import { Phase, GameStatus } from '../enums'
import { CardInstance } from './card'

export interface GameConfig {
  maxCopiesPerCard: number
  deckMinSize: number
  deckMaxSize: number
  startingHandSize: number
  initialLife: number
  mulliganCardsToReturn: number
}

export interface PlayerState {
  index: number
  life: number
  deck: CardInstance[]
  hand: CardInstance[]
  unitField: CardInstance[]
  supportField: CardInstance[]
  graveyard: CardInstance[]
}

export interface GameState {
  status: GameStatus
  config: GameConfig
  players: PlayerState[]
  currentPlayerIndex: number
  phase: Phase
  turnNumber: number
  chain: ChainLink[]
  battlefieldId: string
}

export interface ChainLink {
  id: string
  cardInstanceId: string
  playerIndex: number
  effect: string
  targetIds: string[]
  resolved: boolean
}

export interface CombatPair {
  attackerId: string
  blockerId: string | null
  attackerPlayerIndex: number
  blockerPlayerIndex: number | null
  damageToBlocker: number
  damageToAttacker: number
}

export interface VoteState {
  type: 'coinflip' | 'choose_player'
  votes: Record<number, string>
  result?: string
}
