import { CardType, SupportType, Zone, UnitState, Rarity } from '../enums'

export interface CardTemplate {
  id: string
  name: string
  type: CardType
  supportType?: SupportType
  subtypes: string[]
  rarity: Rarity
  level?: number
  faction?: string
  element?: string
  baseStrength?: number
  baseResistance?: number
  description: string
  keywords: string[]
  effects: EffectDefinition[]
  costs: CostDefinition[]
}

export interface CardInstance {
  instanceId: string
  templateId: string
  zone: Zone
  ownerIndex: number
  strength: number
  resistance: number
  maxResistance: number
  state: UnitState | null
  equipmentIds: string[]
  faceDown: boolean
  modifiers: Modifier[]
}

export interface EffectDefinition {
  trigger: EffectTrigger
  condition?: string
  effectType: EffectType
  params: Record<string, unknown>
  timing?: 'before' | 'after' | 'last'
  customHook?: string
}

export interface CostDefinition {
  type: CostType
  params: Record<string, unknown>
}

export interface Modifier {
  id: string
  sourceCardId: string
  stat: 'strength' | 'resistance' | 'both'
  strengthDelta: number
  resistanceDelta: number
  duration: 'permanent' | 'untilEndOfTurn' | 'untilRemoved'
  keywordAdd?: string[]
  keywordRemove?: string[]
}

export type EffectTrigger =
  | 'onPlay'
  | 'onSummon'
  | 'onDeath'
  | 'onAttack'
  | 'onBlock'
  | 'onDamage'
  | 'onTurnStart'
  | 'onTurnEnd'
  | 'onPhaseEnter'
  | 'continuous'
  | 'onActivation'
  | 'reactive'
  | 'onEquip'
  | 'onUnequip'

export type EffectType =
  | 'modifyStats'
  | 'drawCards'
  | 'dealDamage'
  | 'healUnit'
  | 'healAllUnits'
  | 'destroyUnit'
  | 'returnToHand'
  | 'searchDeck'
  | 'shuffleDeck'
  | 'createToken'
  | 'discardCard'
  | 'equipToUnit'
  | 'addKeyword'
  | 'removeKeyword'
  | 'setUnitState'
  | 'moveToZone'
  | 'preventDamage'
  | 'negateEffect'
  | 'copyEffect'

export type CostType =
  | 'none'
  | 'discardCards'
  | 'payLife'
  | 'tapUnit'
  | 'sacrificeUnit'
  | 'specificLevelOnField'
