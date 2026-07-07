import React from 'react'
import {
  CardInstance,
  CardTemplate,
  GameEvent,
  GameState,
  Phase,
  UnitState,
  TurnAction,
  ActionPayload,
} from '@kam-tcg/shared'
import { UseWebSocketState, UseWebSocketActions, PromptData } from '../hooks/useWebSocket'
import { FieldZone } from '../components/FieldZone'
import { Card } from '../components/Card'

interface Props {
  state: UseWebSocketState
  actions: UseWebSocketActions
  templates: Map<string, CardTemplate>
}

export function GameScene({ state, actions, templates }: Props) {
  const { gameState, playerIndex, hand, prompts, events, error, gameStatus } = state
  const mulliganPrompt = prompts.find(p => p.kind === 'mulligan')
  const currentPhase = gameState?.phase

  if (!gameState || playerIndex === null) {
    return (
      <div style={centerStyle}>
        <h2>Waiting for game...</h2>
        <p>Room: {state.roomId}</p>
      </div>
    )
  }

  const me = gameState.players[playerIndex]
  const opponent = gameState.players[1 - playerIndex]
  const isMyTurn = gameState.currentPlayerIndex === playerIndex

  const handleCardClick = (card: CardInstance, zone: string) => {
    if (!isMyTurn) return
    const template = templates.get(card.templateId)
    if (!template) return

    if (currentPhase === Phase.Main) {
      if (zone === 'hand') {
        if (template.type === 'unit') {
          actions.sendAction(TurnAction.SummonUnit, {
            type: 'summon_unit',
            cardId: card.instanceId,
          })
        } else if (template.type === 'support') {
          actions.sendAction(TurnAction.PlaySupport, {
            type: 'play_support',
            cardId: card.instanceId,
          })
        }
      }
    } else if (currentPhase === Phase.Combat) {
      if (zone === 'unitField') {
        actions.sendAction(TurnAction.DeclareAttacker, {
          type: 'declare_attacker',
          unitId: card.instanceId,
        })
      }
    }
  }

  const handleOpponentCardClick = (card: CardInstance, zone: string) => {
    if (!isMyTurn) return
    if (zone === 'unitField') {
      actions.sendAction(TurnAction.DeclareBlocker, {
        type: 'declare_blocker',
        attackerId: card.instanceId,
        blockerId: card.instanceId,
      })
    }
  }

  return (
    <div style={containerStyle}>
      {prompts.length > 0 && !mulliganPrompt && (
        <PromptOverlay
          prompts={prompts}
          gameState={gameState}
          playerIndex={playerIndex}
          templates={templates}
          onResponse={actions.sendPromptResponse}
        />
      )}
      {gameStatus === 'finished' && (
        <GameOverOverlay />
      )}

      <div style={fieldSectionStyle}>
        <FieldZone
          title="Opponent Hand"
          cards={opponent.hand}
          templates={templates}
          zoneType="hand"
          isOpponent
        />
        <FieldZone
          title="Opponent Units"
          cards={opponent.unitField}
          templates={templates}
          zoneType="unitField"
          isOpponent
        />
        <FieldZone
          title="Opponent Support"
          cards={opponent.supportField}
          templates={templates}
          zoneType="supportField"
          isOpponent
        />
      </div>

      <EventsLog events={state.events} currentPhase={currentPhase} turnNumber={gameState.turnNumber} />

      <div style={fieldSectionStyle}>
        <FieldZone
          title="Your Support"
          cards={me.supportField}
          templates={templates}
          zoneType="supportField"
        />
        <FieldZone
          title="Your Units"
          cards={me.unitField}
          templates={templates}
          zoneType="unitField"
          onCardClick={(c) => handleCardClick(c, 'unitField')}
        />
      </div>

      <div style={handSectionStyle}>
        <FieldZone
          title="Your Hand"
          cards={hand}
          templates={templates}
          zoneType="hand"
          onCardClick={(c) => handleCardClick(c, 'hand')}
        />
      </div>

      <div style={actionsBarStyle}>
        <span style={{ fontSize: 12, color: '#666' }}>
          {isMyTurn ? 'Your turn' : "Opponent's turn"} | Phase: {currentPhase} | Turn {gameState.turnNumber}
          {me ? ` | Life: ${me.life}` : ''} | Opp Life: {opponent ? opponent.life : ''}
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          {isMyTurn && (
            <button
              onClick={() => actions.sendAction(TurnAction.Pass, { type: 'pass' })}
              style={btnStyle}
            >
              Pass
            </button>
          )}
          <button onClick={() => actions.sendAction(TurnAction.Concede, { type: 'concede' })} style={{ ...btnStyle, backgroundColor: '#ffebee' }}>
            Concede
          </button>
        </div>
      </div>

      {mulliganPrompt && (
        <MulliganOverlay
          prompt={mulliganPrompt}
          hand={hand}
          templates={templates}
          onConfirm={actions.sendMulligan}
          onSkip={() => actions.sendPromptResponse(mulliganPrompt.promptId, [])}
        />
      )}

      {error && (
        <div style={{ position: 'fixed', bottom: 8, left: 8, right: 8, backgroundColor: '#ffebee', color: '#c62828', padding: 8, borderRadius: 4, fontSize: 12, textAlign: 'center' }}>
          {error}
        </div>
      )}
    </div>
  )
}

function MulliganOverlay({ prompt, hand, templates, onConfirm, onSkip }: {
  prompt: PromptData
  hand: CardInstance[]
  templates: Map<string, CardTemplate>
  onConfirm: (ids: string[]) => void
  onSkip: () => void
}) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set())

  const toggleCard = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div style={overlayStyle}>
      <div style={overlayBoxStyle}>
        <h3 style={{ margin: '0 0 8px' }}>Mulligan</h3>
        <p style={{ fontSize: 12, color: '#666', margin: '0 0 12px' }}>
          Select cards to return to the deck and draw again (min 1 less).
        </p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 12 }}>
          {hand.map(card => {
            const template = templates.get(card.templateId)
            if (!template) return null
            return (
              <div key={card.instanceId} onClick={() => toggleCard(card.instanceId)}>
                <Card card={card} template={template} small selected={selected.has(card.instanceId)} />
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <button onClick={onSkip} style={btnStyle}>Keep Hand</button>
          <button
            onClick={() => onConfirm(Array.from(selected))}
            style={{ ...btnStyle, backgroundColor: '#e3f2fd' }}
            disabled={selected.size === 0}
          >
            Mulligan ({selected.size})
          </button>
        </div>
      </div>
    </div>
  )
}

function PromptOverlay({ prompts, gameState, playerIndex, templates, onResponse }: {
  prompts: PromptData[]
  gameState: GameState
  playerIndex: number
  templates: Map<string, CardTemplate>
  onResponse: (promptId: string, response: unknown) => void
}) {
  const prompt = prompts[0]
  const [selectedTarget, setSelectedTarget] = React.useState<string | null>(null)
  const me = gameState.players[playerIndex]
  const opponent = gameState.players[1 - playerIndex]

  const handleConfirm = () => {
    if (!selectedTarget) return
    onResponse(prompt.promptId, { action: 'declare_blocker', payload: { attackerId: (prompt.data as any)?.attackerId, blockerId: selectedTarget } })
    setSelectedTarget(null)
  }

  const handleSkipBlock = () => {
    const attackerId = (prompt.data as any)?.attackerId
    if (attackerId) {
      onResponse(prompt.promptId, { action: 'pass_block', payload: { attackerId } })
    }
  }

  const availableCards = React.useMemo(() => {
    switch (prompt.kind) {
      case 'choose_blocker':
        return me.unitField.filter(u => u.state === UnitState.Active)
      default:
        return []
    }
  }, [prompt, me])

  if (prompt.kind !== 'choose_blocker') return null

  return (
    <div style={overlayStyle}>
      <div style={overlayBoxStyle}>
        <h3 style={{ margin: '0 0 4px' }}>Choose Blocker</h3>
        <p style={{ fontSize: 12, color: '#666', margin: '0 0 12px' }}>
          Select a unit to block the incoming attack, or skip.
        </p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 12, maxHeight: 200, overflowY: 'auto' }}>
          {availableCards.map(card => {
            const template = templates.get(card.templateId)
            if (!template) return null
            return (
              <div key={card.instanceId} onClick={() => setSelectedTarget(card.instanceId)}>
                <Card card={card} template={template} small selected={selectedTarget === card.instanceId} />
              </div>
            )
          })}
          {availableCards.length === 0 && (
            <div style={{ color: '#999', fontStyle: 'italic' }}>No units available to block</div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <button onClick={handleSkipBlock} style={btnStyle}>Skip Block</button>
          <button
            onClick={handleConfirm}
            style={{ ...btnStyle, backgroundColor: '#e3f2fd' }}
            disabled={!selectedTarget}
          >
            Block
          </button>
        </div>
      </div>
    </div>
  )
}

function EventsLog({ events, currentPhase, turnNumber }: {
  events: GameEvent[]
  currentPhase?: Phase
  turnNumber: number
}) {
  const bottomRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [events.length])

  return (
    <div style={{
      borderTop: '1px solid #ddd',
      borderBottom: '1px solid #ddd',
      padding: '4px 8px',
      margin: '4px 0',
      maxHeight: 120,
      overflowY: 'auto',
      backgroundColor: '#fafafa',
      fontSize: 11,
      fontFamily: 'monospace',
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: 2, fontSize: 12 }}>
        Turn {turnNumber} — {currentPhase}
      </div>
      {events.length === 0 && (
        <div style={{ color: '#bbb', fontStyle: 'italic' }}>No events yet</div>
      )}
      {events.map((ev, i) => (
        <div key={i} style={{ color: '#555', padding: '1px 0' }}>
          {formatEvent(ev)}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}

function GameOverOverlay() {
  return (
    <div style={overlayStyle}>
      <div style={overlayBoxStyle}>
        <h2>Game Over</h2>
        <p>Check the server for results.</p>
      </div>
    </div>
  )
}

function formatEvent(event: { type: string; data: Record<string, unknown> }): string {
  const d = event.data
  switch (event.type) {
    case 'GameStarted': return 'Game started!'
    case 'TurnStarted': return `Turn ${d.turnNumber || '?'} started`
    case 'PhaseChanged': return `Phase → ${d.phase || '?'}`
    case 'CardDrawn': return `P${d.playerIndex ?? '?'} drew ${d.count ?? 'a'} card(s)`
    case 'UnitSummoned': return `Unit summoned (P${d.playerIndex ?? '?'})`
    case 'SupportPlayed': return `Support played (P${d.playerIndex ?? '?'})`
    case 'AttackerDeclared': return `Attacker declared (P${d.playerIndex ?? '?'})`
    case 'BlockerDeclared': return `Blocker assigned`
    case 'CombatResolved': return `Combat: ${d.damageToAttacker ?? '?'} ↔ ${d.damageToBlocker ?? '?'}`
    case 'DamageDealt': return `${d.amount ?? '?'} damage dealt`
    case 'UnitDestroyed': return `Unit destroyed`
    case 'LifeChanged': return `P${d.playerIndex ?? '?'} life: ${d.life ?? '?'} (-${d.damage ?? '?'})`
    case 'TurnEnded': return `Turn ended`
    case 'GameOver': return `Game over! P${d.winnerIndex ?? '?'} wins`
    default: return `${event.type}`
  }
}

const containerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  overflowY: 'auto',
  padding: 8,
  boxSizing: 'border-box',
}

const fieldSectionStyle: React.CSSProperties = {
  border: '1px solid #e0e0e0',
  borderRadius: 6,
  padding: 8,
  margin: '4px 0',
  backgroundColor: '#f9f9f9',
}

const handSectionStyle: React.CSSProperties = {
  border: '1px solid #e0e0e0',
  borderRadius: 6,
  padding: 8,
  margin: '4px 0',
  backgroundColor: '#fffde7',
  minHeight: 140,
}

const actionsBarStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '8px 4px',
  borderTop: '1px solid #ddd',
  marginTop: 4,
}

const centerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100vh',
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 100,
}

const overlayBoxStyle: React.CSSProperties = {
  backgroundColor: '#fff',
  borderRadius: 12,
  padding: 24,
  maxWidth: 500,
  width: '90%',
  textAlign: 'center',
  boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
}

const btnStyle: React.CSSProperties = {
  padding: '8px 16px',
  fontSize: 13,
  borderRadius: 6,
  border: '1px solid #ccc',
  backgroundColor: '#fff',
  cursor: 'pointer',
  fontWeight: 600,
}
