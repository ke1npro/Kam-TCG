import React from 'react'
import { GameWebSocket } from '../ws/websocket'
import {
  ServerMessage,
  ClientMessage,
  GameState,
  CardInstance,
  GameEvent,
  PromptKind,
  TurnAction,
  ActionPayload,
  VoteState,
} from '@kam-tcg/shared'

export interface PromptData {
  promptId: string
  kind: PromptKind
  data: unknown
}

export interface UseWebSocketState {
  connected: boolean
  roomId: string | null
  playerIndex: number | null
  gameState: GameState | null
  hand: CardInstance[]
  prompts: PromptData[]
  events: GameEvent[]
  error: string | null
  gameStatus: 'menu' | 'vote' | 'mulligan' | 'inProgress' | 'finished'
  vote: VoteState | null
}

export interface UseWebSocketActions {
  createRoom: (maxPlayers?: number) => void
  joinRoom: (roomId: string) => void
  vote: (choice: string) => void
  sendMulligan: (cardIds: string[]) => void
  sendAction: (action: TurnAction, payload: ActionPayload) => void
  sendPromptResponse: (promptId: string, response: unknown) => void
}

export function useWebSocket(url: string): { state: UseWebSocketState; actions: UseWebSocketActions } {
  const [connected, setConnected] = React.useState(false)
  const [roomId, setRoomId] = React.useState<string | null>(null)
  const [playerIndex, setPlayerIndex] = React.useState<number | null>(null)
  const [gameState, setGameState] = React.useState<GameState | null>(null)
  const [prompts, setPrompts] = React.useState<PromptData[]>([])
  const [events, setEvents] = React.useState<GameEvent[]>([])
  const [error, setError] = React.useState<string | null>(null)
  const [gameStatus, setGameStatus] = React.useState<'menu' | 'vote' | 'mulligan' | 'inProgress' | 'finished'>('menu')
  const [voteState, setVoteState] = React.useState<VoteState | null>(null)

  const wsRef = React.useRef<GameWebSocket | null>(null)

  const hand = React.useMemo(() => {
    if (!gameState || playerIndex === null) return []
    return gameState.players[playerIndex]?.hand || []
  }, [gameState, playerIndex])

  React.useEffect(() => {
    const ws = new GameWebSocket()
    wsRef.current = ws
    ws.connect(url)

    ws.onMessage((msg: ServerMessage) => {
      switch (msg.type) {
        case 'room_state':
          setRoomId(msg.roomId)
          setConnected(true)
          break
        case 'vote_start':
          setVoteState(msg.vote)
          setGameStatus('vote')
          break
        case 'vote_result':
          setVoteState(null)
          break
        case 'game_start':
          setPlayerIndex(msg.yourIndex)
          setGameState(msg.gameState)
          setGameStatus('inProgress')
          break
        case 'state_update':
          setGameState(msg.gameState)
          setPrompts([])
          break
        case 'event':
          setEvents(prev => [...prev.slice(-49), msg.event])
          break
        case 'prompt':
          setPrompts(prev => [...prev, {
            promptId: msg.promptId,
            kind: msg.kind,
            data: msg.data,
          }])
          if (msg.kind === 'mulligan') {
            setGameStatus('mulligan')
          }
          break
        case 'game_over':
          setGameStatus('finished')
          break
        case 'error':
          setError(msg.message)
          break
      }
    })

    return () => {
      ws.disconnect()
    }
  }, [url])

  const sendMessage = React.useCallback((msg: ClientMessage) => {
    wsRef.current?.send(msg)
  }, [])

  const createRoom = React.useCallback((maxPlayers: number = 2) => {
    sendMessage({ type: 'create_room', maxPlayers })
  }, [sendMessage])

  const joinRoom = React.useCallback((roomId: string) => {
    sendMessage({ type: 'join_room', roomId })
  }, [sendMessage])

  const vote = React.useCallback((choice: string) => {
    sendMessage({ type: 'vote', choice })
  }, [sendMessage])

  const sendMulligan = React.useCallback((cardIds: string[]) => {
    sendMessage({ type: 'mulligan', cardIds })
  }, [sendMessage])

  const sendAction = React.useCallback((action: TurnAction, payload: ActionPayload) => {
    sendMessage({ type: 'action', action, payload })
  }, [sendMessage])

  const sendPromptResponse = React.useCallback((promptId: string, response: unknown) => {
    sendMessage({ type: 'prompt_response', promptId, response })
    setPrompts(prev => prev.filter(p => p.promptId !== promptId))
  }, [sendMessage])

  return {
    state: {
      connected,
      roomId,
      playerIndex,
      gameState,
      hand,
      prompts,
      events,
      error,
      gameStatus,
      vote: voteState,
    },
    actions: {
      createRoom,
      joinRoom,
      vote,
      sendMulligan,
      sendAction,
      sendPromptResponse,
    },
  }
}
