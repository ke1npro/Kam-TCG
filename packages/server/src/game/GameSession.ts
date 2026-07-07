import { GameEngine } from '@kam-tcg/engine'
import { GameState, Zone, GameStatus } from '@kam-tcg/shared'
import { cardRegistry } from '@kam-tcg/card-data'

interface PlayerConnection {
  playerIndex: number
  send: (msg: string) => void
}

export class GameSession {
  private engine: GameEngine
  private roomId: string
  private connections: PlayerConnection[]
  private templateIds: string[][]
  private mulliganDone: Set<number> = new Set()

  constructor(roomId: string, connections: PlayerConnection[], deckTemplateIds: string[][]) {
    this.roomId = roomId
    this.connections = connections
    this.templateIds = deckTemplateIds

    this.engine = new GameEngine({
      maxCopiesPerCard: 3,
      deckMinSize: 40,
      deckMaxSize: 60,
      startingHandSize: 5,
      initialLife: 100,
      mulliganCardsToReturn: 1,
    })

    this.engine.registerTemplates(cardRegistry.getAll())
  }

  start(): void {
    this.engine.startGame(this.templateIds, this.connections.length)

    const eventTypes = [
      'GameStarted', 'TurnStarted', 'PhaseChanged', 'CardDrawn',
      'UnitSummoned', 'SupportPlayed', 'AttackerDeclared', 'BlockerDeclared',
      'CombatResolved', 'DamageDealt', 'UnitDestroyed', 'CardMoved',
      'ChainStarted', 'ChainLinked', 'ChainResolved', 'EffectActivated',
      'EffectApplied', 'LifeChanged', 'TurnEnded', 'GameOver', 'MulliganDone',
    ] as const

    for (const eventType of eventTypes) {
      this.engine.eventBus.on(eventType, (data) => {
        this.broadcast({
          type: 'event',
          event: { type: eventType, timestamp: Date.now(), data },
        })
      })
    }

    for (let i = 0; i < this.connections.length; i++) {
      const state = this.getFilteredState(i)
      this.sendTo(i, { type: 'game_start', gameState: state, yourIndex: i })

      const hand = this.engine.state.players[i].hand.map((c) => c.instanceId)
      this.sendTo(i, { type: 'hand', cards: hand })

      this.sendTo(i, { type: 'prompt', promptId: 'mulligan', kind: 'mulligan', data: { hand } })
    }
  }

  handleAction(playerIndex: number, action: string, payload: unknown): void {
    this.engine.executeAction(playerIndex, action, payload)

    if (this.engine.state.status === GameStatus.Finished) {
      const winnerIndex = this.engine.state.players.findIndex((p) => p.life > 0)
      this.broadcast({
        type: 'game_over',
        winnerIndex: winnerIndex >= 0 ? winnerIndex : 0,
        reason: 'game_end',
      })
      return
    }

    for (let i = 0; i < this.connections.length; i++) {
      const state = this.getFilteredState(i)
      this.sendTo(i, { type: 'state_update', gameState: state })
    }
  }

  handleMulligan(playerIndex: number, cardIds: string[]): void {
    if (this.mulliganDone.has(playerIndex)) return

    if (cardIds.length > 0) {
      const player = this.engine.state.players[playerIndex]
      for (const id of cardIds) {
        const card = player.hand.find((c) => c.instanceId === id)
        if (card) {
          this.engine.zoneManager.moveCard(card, Zone.Deck, this.engine.state.players)
        }
      }
      this.engine.zoneManager.shuffleDeck(player)
      const drawCount = Math.max(0, cardIds.length - 1)
      this.engine.zoneManager.drawCards(player, drawCount)
    }
    this.mulliganDone.add(playerIndex)

    this.engine.eventBus.emit('MulliganDone', { playerIndex, returnedCount: cardIds.length })

    if (this.mulliganDone.size >= this.connections.length) {
      this.engine.finalizeMulligan()

      for (let i = 0; i < this.connections.length; i++) {
        const state = this.getFilteredState(i)
        this.sendTo(i, { type: 'state_update', gameState: state })
        const hand = this.engine.state.players[i].hand.map((c) => c.instanceId)
        this.sendTo(i, { type: 'hand', cards: hand })
      }
    }
  }

  sendPrompt(playerIndex: number, promptId: string, kind: string, data: unknown): void {
    this.sendTo(playerIndex, { type: 'prompt', promptId, kind, data })
  }

  private broadcast(message: object): void {
    const json = JSON.stringify(message)
    for (const conn of this.connections) {
      conn.send(json)
    }
  }

  private sendTo(playerIndex: number, message: object): void {
    const conn = this.connections.find((c) => c.playerIndex === playerIndex)
    if (conn) {
      conn.send(JSON.stringify(message))
    }
  }

  getFilteredState(forPlayerIndex: number): GameState {
    const state = this.engine.state
    return {
      ...state,
      players: state.players.map((player, idx) => {
        if (idx === forPlayerIndex) return player
        return {
          ...player,
          hand: [],
          deck: [],
          supportField: player.supportField.map((c) =>
            c.faceDown
              ? { ...c, templateId: 'hidden', strength: 0, resistance: 0, maxResistance: 0, equipmentIds: [], modifiers: [] }
              : c
          ),
        }
      }),
    }
  }
}
