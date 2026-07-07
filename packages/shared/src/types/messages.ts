import { TurnAction, Phase } from '../enums'
import { GameState, VoteState, CombatPair } from './game'

export type ServerMessage =
  | { type: 'room_state'; roomId: string; players: number; maxPlayers: number }
  | { type: 'vote_start'; vote: VoteState }
  | { type: 'vote_result'; winner: number }
  | { type: 'game_start'; gameState: GameState; yourIndex: number }
  | { type: 'hand'; cards: string[] }
  | { type: 'state_update'; gameState: GameState }
  | { type: 'event'; event: GameEvent }
  | { type: 'prompt'; promptId: string; kind: PromptKind; data: unknown }
  | { type: 'game_over'; winnerIndex: number; reason: string }
  | { type: 'error'; code: string; message: string }

export type ClientMessage =
  | { type: 'create_room'; maxPlayers: number }
  | { type: 'join_room'; roomId: string }
  | { type: 'vote'; choice: string }
  | { type: 'mulligan'; cardIds: string[] }
  | { type: 'mulligan_done' }
  | { type: 'action'; action: TurnAction; payload: ActionPayload }
  | { type: 'prompt_response'; promptId: string; response: unknown }

export type ActionPayload =
  | { type: 'summon_unit'; cardId: string; costCardIds?: string[] }
  | { type: 'play_support'; cardId: string; targetId?: string; faceDown?: boolean }
  | { type: 'declare_attacker'; unitId: string }
  | { type: 'declare_blocker'; attackerId: string; blockerId: string }
  | { type: 'activate_reactive'; cardId: string; targetId?: string }
  | { type: 'pass' }
  | { type: 'concede' }

export type PromptKind =
  | 'choose_attacker'
  | 'choose_blocker'
  | 'choose_target'
  | 'choose_reaction'
  | 'mulligan'

export interface GameEvent {
  type: GameEventType
  timestamp: number
  data: Record<string, unknown>
}

export type GameEventType =
  | 'GameStarted'
  | 'TurnStarted'
  | 'PhaseChanged'
  | 'CardDrawn'
  | 'UnitSummoned'
  | 'SupportPlayed'
  | 'AttackerDeclared'
  | 'BlockerDeclared'
  | 'CombatResolved'
  | 'DamageDealt'
  | 'UnitDestroyed'
  | 'CardMoved'
  | 'ChainStarted'
  | 'ChainLinked'
  | 'ChainResolved'
  | 'EffectActivated'
  | 'EffectApplied'
  | 'LifeChanged'
  | 'TurnEnded'
  | 'GameOver'
  | 'MulliganDone'
