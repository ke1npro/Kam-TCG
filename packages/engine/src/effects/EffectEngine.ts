import {
  GameState,
  EffectTrigger,
  CardTemplate,
  CardInstance,
  EffectDefinition,
} from '@kam-tcg/shared'
import { EventBus } from '../events/EventBus'
import { GameEngine } from '../core/GameEngine'

export interface EffectContext {
  instanceId?: string
  templateId?: string
  playerIndex?: number
  targetId?: string
  gameState?: GameState
  [key: string]: unknown
}

export class EffectEngine {
  private customHooks: Map<string, (ctx: EffectContext) => void> = new Map()

  constructor(
    private eventBus: EventBus,
    private engine: GameEngine
  ) {}

  registerHook(name: string, fn: (ctx: EffectContext) => void): void {
    this.customHooks.set(name, fn)
  }

  triggerEffects(trigger: EffectTrigger, ctx: EffectContext): void {
    const state = ctx.gameState
    if (!state || ctx.playerIndex === undefined) return

    const player = state.players[ctx.playerIndex]
    const allCards = [
      ...player.unitField,
      ...player.supportField,
    ]

    for (const card of allCards) {
      const template = this.engine.getTemplate(card.templateId)
      if (!template) continue

      for (const effectDef of template.effects) {
        if (effectDef.trigger !== trigger && effectDef.trigger !== 'continuous') continue

        if (effectDef.customHook) {
          const hook = this.customHooks.get(effectDef.customHook)
          if (hook) {
            hook(ctx)
          }
          continue
        }

        this.executeEffect(effectDef, card, template, ctx)
      }
    }
  }

  private executeEffect(
    effectDef: EffectDefinition,
    _card: CardInstance,
    template: CardTemplate,
    ctx: EffectContext
  ): void {
    this.eventBus.emit('EffectActivated', {
      effectType: effectDef.effectType,
      cardId: template.id,
      params: effectDef.params,
    })

    const state = ctx.gameState
    if (!state || ctx.playerIndex === undefined) return
    const player = state.players[ctx.playerIndex]
    const params = effectDef.params as Record<string, unknown>

    switch (effectDef.effectType) {
      case 'drawCards': {
        const amount = (params.amount as number) || 1
        const drawn = this.engine.zoneManager.drawCards(player, amount)
        this.eventBus.emit('CardDrawn', {
          playerIndex: ctx.playerIndex,
          count: drawn.length,
        })
        break
      }

      case 'healUnit': {
        const fullHeal = params.fullHeal as boolean
        const targetId = ctx.targetId
        const allUnits = [
          ...state.players[ctx.playerIndex].unitField,
          ...state.players[1 - ctx.playerIndex].unitField,
        ]
        const target = targetId
          ? allUnits.find((u) => u.instanceId === targetId)
          : null
        if (target) {
          if (fullHeal) {
            target.resistance = target.maxResistance
          } else {
            const amount = (params.amount as number) || 1
            target.resistance = Math.min(target.maxResistance, target.resistance + amount)
          }
        }
        break
      }

      case 'dealDamage': {
        const amount = (params.amount as number) || 1
        const targetId = ctx.targetId
        if (targetId) {
          const allUnits = state.players.flatMap((p) => p.unitField)
          const target = allUnits.find((u) => u.instanceId === targetId)
          if (target) {
            target.resistance -= amount
            this.eventBus.emit('DamageDealt', {
              targetId,
              amount,
              sourceCardId: template.id,
            })
            if (target.resistance <= 0) {
              this.eventBus.emit('UnitDestroyed', { instanceId: target.instanceId })
            }
          }
        }
        break
      }

      case 'modifyStats': {
        const strDelta = (params.strength as number) || 0
        const resDelta = (params.resistance as number) || 0
        const duration = (params.duration as string) || 'permanent'
        const subtype = params.subtype as string | undefined
        const excludeSelf = params.excludeSelf as boolean
        const targetField = params.target as string

        if (targetField === 'allied') {
          for (const unit of player.unitField) {
            if (excludeSelf && unit.instanceId === ctx.instanceId) continue
            const tpl = this.engine.getTemplate(unit.templateId)
            if (subtype && !tpl?.subtypes.includes(subtype)) continue

            unit.modifiers.push({
              id: `mod_${template.id}_${unit.instanceId}_${Date.now()}`,
              sourceCardId: template.id,
              stat: 'both',
              strengthDelta: strDelta,
              resistanceDelta: resDelta,
              duration: duration as 'permanent' | 'untilEndOfTurn' | 'untilRemoved',
            })
            unit.strength += strDelta
            unit.resistance += resDelta
            unit.maxResistance += resDelta
          }
        } else if (targetField === 'equipped' && ctx.targetId) {
          const allUnits = state.players.flatMap((p) => p.unitField)
          const equipped = allUnits.find((u) => u.instanceId === ctx.targetId)
          if (equipped) {
            equipped.modifiers.push({
              id: `equip_mod_${template.id}_${equipped.instanceId}`,
              sourceCardId: template.id,
              stat: 'both',
              strengthDelta: strDelta,
              resistanceDelta: resDelta,
              duration: 'untilRemoved',
            })
            equipped.strength += strDelta
            equipped.resistance += resDelta
            equipped.maxResistance += resDelta
          }
        }
        break
      }

      case 'discardCard': {
        const amount = (params.amount as number) || 1
        for (let i = 0; i < amount && player.hand.length > 0; i++) {
          const card = player.hand[player.hand.length - 1]
          this.engine.moveToGraveyard(card)
        }
        break
      }

      case 'addKeyword': {
        const keyword = params.keyword as string
        if (keyword) {
          player.unitField.forEach((u) => {
            if (!u.modifiers.find((m) => m.keywordAdd?.includes(keyword))) {
              u.modifiers.push({
                id: `kw_${Date.now()}_${u.instanceId}`,
                sourceCardId: template.id,
                stat: 'both',
                strengthDelta: 0,
                resistanceDelta: 0,
                duration: 'untilRemoved',
                keywordAdd: [keyword],
              })
            }
          })
        }
        break
      }

      default:
        break
    }
  }
}
