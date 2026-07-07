import { CardInstance, GameState, ChainLink, Zone } from '@kam-tcg/shared'
import { EventBus } from '../events/EventBus'
import { EffectEngine } from '../effects/EffectEngine'

export class ChainResolver {
  private links: ChainLink[] = []
  private linkCounter = 0

  constructor(private eventBus: EventBus) {}

  startChain(card: CardInstance, playerIndex: number): void {
    this.linkCounter++
    this.links.push({
      id: `chain_${this.linkCounter}`,
      cardInstanceId: card.instanceId,
      playerIndex,
      effect: card.templateId,
      targetIds: [],
      resolved: false,
    })
  }

  addLink(card: CardInstance, playerIndex: number): void {
    this.linkCounter++
    this.links.push({
      id: `chain_${this.linkCounter}`,
      cardInstanceId: card.instanceId,
      playerIndex,
      effect: card.templateId,
      targetIds: [],
      resolved: false,
    })

    this.eventBus.emit('ChainLinked', {
      linkId: `chain_${this.linkCounter}`,
      cardInstanceId: card.instanceId,
      playerIndex,
    })
  }

  resolve(state: GameState, effectEngine: EffectEngine): void {
    for (let i = this.links.length - 1; i >= 0; i--) {
      const link = this.links[i]
      const player = state.players[link.playerIndex]
      const card = [...player.unitField, ...player.supportField].find(
        (c) => c.instanceId === link.cardInstanceId
      )
      if (card) {
        effectEngine.triggerEffects('onActivation', {
          instanceId: card.instanceId,
          templateId: card.templateId,
          playerIndex: link.playerIndex,
          gameState: state,
        })

        if (card.zone === Zone.SupportField) {
          card.zone = Zone.Graveyard
        }
      }
      link.resolved = true
    }

    this.eventBus.emit('ChainResolved', { linkCount: this.links.length })
    this.links = []
  }
}
