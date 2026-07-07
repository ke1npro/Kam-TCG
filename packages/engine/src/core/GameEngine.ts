import {
  GameState,
  GameConfig,
  PlayerState,
  CardTemplate,
  CardInstance,
  Zone,
  Phase,
  UnitState,
  GameStatus,
  SupportType,
} from '@kam-tcg/shared'
import { EventBus } from '../events/EventBus'
import { ZoneManager } from './ZoneManager'
import { TurnManager } from './TurnManager'
import { CombatResolver } from '../combat/CombatResolver'
import { ChainResolver } from '../chain/ChainResolver'
import { EffectEngine } from '../effects/EffectEngine'

export class GameEngine {
  public state!: GameState
  public eventBus: EventBus
  public zoneManager: ZoneManager
  public turnManager: TurnManager
  public combatResolver: CombatResolver
  public chainResolver: ChainResolver
  public effectEngine: EffectEngine

  private templates: Map<string, CardTemplate> = new Map()
  private instanceCounter = 0

  constructor(config: GameConfig) {
    this.eventBus = new EventBus()
    this.zoneManager = new ZoneManager()
    this.turnManager = new TurnManager(this.eventBus)
    this.combatResolver = new CombatResolver(this.eventBus)
    this.chainResolver = new ChainResolver(this.eventBus)
    this.effectEngine = new EffectEngine(this.eventBus, this)
  }

  registerTemplates(templates: CardTemplate[]): void {
    for (const t of templates) {
      this.templates.set(t.id, t)
    }
  }

  getTemplate(id: string): CardTemplate | undefined {
    return this.templates.get(id)
  }

  startGame(templateIds: string[][], playerCount: number): GameState {
    this.state = this.createInitialState(templateIds, playerCount)
    this.state.status = GameStatus.Mulligan

    this.eventBus.on('PhaseChanged', (data) => {
      const phase = data.phase as Phase
      if (phase === Phase.Draw) {
        const player = this.state.players[this.state.currentPlayerIndex]
        const drawn = this.zoneManager.drawCards(player, 1)
        this.eventBus.emit('CardDrawn', {
          playerIndex: this.state.currentPlayerIndex,
          count: drawn.length,
        })
      }
    })

    this.eventBus.emit('GameStarted', {
      playerCount,
      turnNumber: this.state.turnNumber,
    })

    return this.state
  }

  mulligan(playerIndex: number, cardIds: string[]): GameState {
    const player = this.state.players[playerIndex]

    for (const id of cardIds) {
      const card = player.hand.find((c) => c.instanceId === id)
      if (!card) throw new Error(`Card ${id} not in hand`)
      this.zoneManager.moveCard(card, Zone.Deck, this.state.players)
    }

    this.zoneManager.shuffleDeck(player)
    const drawCount = Math.max(0, cardIds.length - 1)
    this.zoneManager.drawCards(player, drawCount)

    this.eventBus.emit('MulliganDone', {
      playerIndex,
      returned: cardIds.length,
      drew: drawCount,
    })

    return this.state
  }

  finalizeMulligan(): GameState {
    this.state.status = GameStatus.InProgress
    this.state.phase = Phase.Start
    this.state.currentPlayerIndex = 0
    this.turnManager.startTurn(this.state)
    return this.state
  }

  executeAction(playerIndex: number, action: string, payload: unknown): void {
    switch (action) {
      case 'summon_unit':
        this.handleSummon(playerIndex, payload as { cardId: string; costCardIds?: string[] })
        break
      case 'play_support':
        this.handlePlaySupport(playerIndex, payload as { cardId: string; targetId?: string; faceDown?: boolean })
        break
      case 'declare_attacker':
        this.handleDeclareAttacker(playerIndex, payload as { unitId: string })
        break
      case 'declare_blocker':
        this.handleDeclareBlocker(playerIndex, payload as { attackerId: string; blockerId: string })
        break
      case 'pass_block':
        this.handlePassBlock(playerIndex, payload as { attackerId: string })
        break
      case 'activate_reactive':
        this.handleActivateReactive(playerIndex, payload as { cardId: string; targetId?: string })
        break
      case 'end_combat':
        this.handleEndCombat(playerIndex)
        break
      case 'pass':
        this.handlePass(playerIndex)
        break
      case 'concede':
        this.handleConcede(playerIndex)
        break
      default:
        throw new Error(`Unknown action: ${action}`)
    }
  }

  handleDamageToPlayer(targetPlayerIndex: number, amount: number): void {
    const player = this.state.players[targetPlayerIndex]
    player.life -= amount

    this.eventBus.emit('LifeChanged', {
      playerIndex: targetPlayerIndex,
      life: player.life,
      damage: amount,
    })

    if (player.life <= 0) {
      this.state.status = GameStatus.Finished
      const winnerIndex = targetPlayerIndex === 0 ? 1 : 0
      this.eventBus.emit('GameOver', {
        winnerIndex,
        reason: 'life_zero',
        loserIndex: targetPlayerIndex,
      })
    }
  }

  moveToGraveyard(cardInstance: CardInstance): void {
    this.zoneManager.moveCard(cardInstance, Zone.Graveyard, this.state.players)
    this.eventBus.emit('CardMoved', {
      instanceId: cardInstance.instanceId,
      toZone: Zone.Graveyard,
    })
  }

  private createInstance(templateId: string, ownerIndex: number, zone: Zone): CardInstance {
    const template = this.templates.get(templateId)
    if (!template) throw new Error(`Template not found: ${templateId}`)

    this.instanceCounter++
    return {
      instanceId: `card_${this.instanceCounter}`,
      templateId,
      zone,
      ownerIndex,
      strength: template.baseStrength ?? 0,
      resistance: template.baseResistance ?? 0,
      maxResistance: template.baseResistance ?? 0,
      state: null,
      equipmentIds: [],
      faceDown: false,
      modifiers: [],
    }
  }

  private createInitialState(templateIds: string[][], playerCount: number): GameState {
    const config: GameConfig = {
      maxCopiesPerCard: 3,
      deckMinSize: 40,
      deckMaxSize: 60,
      startingHandSize: 5,
      initialLife: 100,
      mulliganCardsToReturn: 1,
    }

    const players: PlayerState[] = []

    for (let i = 0; i < playerCount; i++) {
      const player: PlayerState = {
        index: i,
        life: config.initialLife,
        deck: [],
        hand: [],
        unitField: [],
        supportField: [],
        graveyard: [],
      }

      for (const tid of templateIds[i]) {
        const card = this.createInstance(tid, i, Zone.Deck)
        player.deck.push(card)
      }

      this.zoneManager.shuffleDeck(player)
      this.zoneManager.drawCards(player, config.startingHandSize)
      players.push(player)
    }

    return {
      status: GameStatus.Mulligan,
      config,
      players,
      currentPlayerIndex: 0,
      phase: Phase.Start,
      turnNumber: 0,
      chain: [],
      battlefieldId: 'default',
    }
  }

  private handleSummon(playerIndex: number, payload: { cardId: string; costCardIds?: string[] }): void {
    const player = this.state.players[playerIndex]
    const card = player.hand.find((c) => c.instanceId === payload.cardId)
    if (!card) throw new Error('Card not in hand')

    const template = this.templates.get(card.templateId)
    if (!template || template.type !== 'unit') throw new Error('Not a unit card')

    const activeUnits = player.unitField.filter((u) => u.state === UnitState.Active)
    const ceiling = Math.max(...activeUnits.map((u) => {
      const t = this.templates.get(u.templateId)
      return t?.level ?? 0
    }), 0)

    if (template.level && template.level > 1 && template.level > ceiling) {
      if (!payload.costCardIds || payload.costCardIds.length === 0) {
        throw new Error('Need to pay summon cost')
      }
      for (const costId of payload.costCardIds) {
        const costUnit = player.unitField.find((u) => u.instanceId === costId)
        if (!costUnit || costUnit.state !== UnitState.Active) throw new Error('Invalid cost unit')
        const costTemplate = this.templates.get(costUnit.templateId)
        if ((costTemplate?.level ?? 0) !== (template.level! - 1)) {
          throw new Error('Cost unit must be exactly one level lower')
        }
        costUnit.state = UnitState.Inactive
        this.eventBus.emit('CardMoved', { instanceId: costId, toZone: Zone.UnitField, state: 'inactive' })
      }
    }

    this.zoneManager.moveCard(card, Zone.UnitField, this.state.players)
    card.state = UnitState.Active

    this.eventBus.emit('UnitSummoned', {
      instanceId: card.instanceId,
      templateId: card.templateId,
      playerIndex,
    })

    this.effectEngine.triggerEffects('onSummon', {
      instanceId: card.instanceId,
      templateId: card.templateId,
      playerIndex,
      gameState: this.state,
    })
  }

  private handlePlaySupport(
    playerIndex: number,
    payload: { cardId: string; targetId?: string; faceDown?: boolean }
  ): void {
    const player = this.state.players[playerIndex]
    const card = player.hand.find((c) => c.instanceId === payload.cardId)
    if (!card) throw new Error('Card not in hand')

    const template = this.templates.get(card.templateId)
    if (!template || template.type !== 'support') throw new Error('Not a support card')

    if (template.supportType === SupportType.Instant) {
      this.zoneManager.moveCard(card, Zone.Graveyard, this.state.players)
      this.effectEngine.triggerEffects('onPlay', {
        instanceId: card.instanceId,
        templateId: card.templateId,
        playerIndex,
        targetId: payload.targetId,
        gameState: this.state,
      })
    } else if (template.supportType === SupportType.Reactive) {
      this.zoneManager.moveCard(card, Zone.SupportField, this.state.players)
      card.faceDown = payload.faceDown ?? true
    } else if (template.supportType === SupportType.Equipment) {
      this.zoneManager.moveCard(card, Zone.SupportField, this.state.players)
      if (payload.targetId) {
        card.modifiers.push({
          id: `equip_${card.instanceId}`,
          sourceCardId: card.instanceId,
          stat: 'both',
          strengthDelta: 0,
          resistanceDelta: 0,
          duration: 'permanent',
        })
        this.eventBus.emit('EffectActivated', {
          effectType: 'equipToUnit',
          cardId: card.instanceId,
          targetId: payload.targetId,
        })
      }
    } else {
      this.zoneManager.moveCard(card, Zone.SupportField, this.state.players)
    }

    this.eventBus.emit('SupportPlayed', {
      instanceId: card.instanceId,
      templateId: card.templateId,
      playerIndex,
      supportType: template.supportType,
      faceDown: card.faceDown,
    })
  }

  private handleDeclareAttacker(playerIndex: number, payload: { unitId: string }): void {
    if (this.state.phase !== Phase.Combat) throw new Error('Not in combat phase')

    const player = this.state.players[playerIndex]
    const unit = player.unitField.find((u) => u.instanceId === payload.unitId)
    if (!unit || unit.state !== UnitState.Active) throw new Error('Invalid attacker')

    this.combatResolver.declareAttacker(unit, playerIndex)

    this.eventBus.emit('AttackerDeclared', {
      instanceId: unit.instanceId,
      playerIndex,
    })
  }

  private handleDeclareBlocker(playerIndex: number, payload: { attackerId: string; blockerId: string }): void {
    const player = this.state.players[playerIndex]
    const blocker = player.unitField.find((u) => u.instanceId === payload.blockerId)
    if (!blocker || blocker.state !== UnitState.Active) throw new Error('Invalid blocker')

    const result = this.combatResolver.resolveCombat(payload.attackerId, blocker, playerIndex)
    if (!result) return

    const attackerPlayer = this.state.players[result.attackerPlayerIndex]
    const attacker = attackerPlayer.unitField.find((u) => u.instanceId === payload.attackerId)
    if (attacker && attacker.resistance <= 0) {
      this.moveToGraveyard(attacker)
    }
    if (blocker.resistance <= 0) {
      this.moveToGraveyard(blocker)
    }

    this.eventBus.emit('BlockerDeclared', {
      attackerId: payload.attackerId,
      blockerId: payload.blockerId,
      blockerPlayerIndex: playerIndex,
    })
  }

  private handlePassBlock(playerIndex: number, payload: { attackerId: string }): void {
    this.combatResolver.passBlocker(payload.attackerId)
    const damage = this.combatResolver.resolveUnblocked(payload.attackerId, playerIndex)
    if (damage > 0) {
      this.handleDamageToPlayer(playerIndex, damage)
    }
  }

  private handleEndCombat(playerIndex: number): void {
    const attackers = this.combatResolver.getPendingAttackers()
    const targetPlayerIndex = playerIndex === 0 ? 1 : 0
    for (const { unit } of attackers) {
      const damage = this.combatResolver.resolveUnblocked(unit.instanceId, targetPlayerIndex)
      if (damage > 0) {
        this.handleDamageToPlayer(targetPlayerIndex, damage)
      }
    }
  }

  private handleActivateReactive(playerIndex: number, payload: { cardId: string; targetId?: string }): void {
    const player = this.state.players[playerIndex]
    const card = player.supportField.find((c) => c.instanceId === payload.cardId)
    if (!card) throw new Error('Reactive card not found')

    this.chainResolver.startChain(card, playerIndex)

    this.eventBus.emit('ChainStarted', {
      instanceId: card.instanceId,
      playerIndex,
    })
  }

  private handlePass(playerIndex: number): void {
    if (this.state.chain.length > 0) {
      this.chainResolver.resolve(this.state, this.effectEngine)
      return
    }

    if (this.state.phase === Phase.Combat && this.combatResolver.getPendingAttackers().length > 0) {
      this.handleEndCombat(playerIndex)
    }

    this.turnManager.nextPhase(this.state)
  }

  private handleConcede(playerIndex: number): void {
    this.state.status = GameStatus.Finished
    const winnerIndex = playerIndex === 0 ? 1 : 0
    this.eventBus.emit('GameOver', {
      winnerIndex,
      reason: 'concede',
      loserIndex: playerIndex,
    })
  }
}
