import { Phase, UnitState, GameState } from '@kam-tcg/shared'
import { EventBus } from '../events/EventBus'

const PHASE_ORDER = [Phase.Start, Phase.Draw, Phase.Main, Phase.Combat, Phase.End]

export class TurnManager {
  constructor(private eventBus: EventBus) {}

  startTurn(state: GameState): void {
    state.turnNumber++
    const player = state.players[state.currentPlayerIndex]

    for (const unit of player.unitField) {
      unit.state = UnitState.Active
      unit.resistance = unit.maxResistance
    }

    state.phase = Phase.Start

    this.eventBus.emit('TurnStarted', {
      playerIndex: state.currentPlayerIndex,
      turnNumber: state.turnNumber,
    })
  }

  nextPhase(state: GameState): void {
    const currentIdx = PHASE_ORDER.indexOf(state.phase)
    if (currentIdx < PHASE_ORDER.length - 1) {
      state.phase = PHASE_ORDER[currentIdx + 1]
    }

    this.eventBus.emit('PhaseChanged', {
      phase: state.phase,
      playerIndex: state.currentPlayerIndex,
    })

    if (state.phase === Phase.End) {
      this.endTurn(state)
    }
  }

  endTurn(state: GameState): void {
    this.eventBus.emit('TurnEnded', {
      playerIndex: state.currentPlayerIndex,
    })

    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length
    this.startTurn(state)
  }
}
