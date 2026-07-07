import { ClientMessage } from '@kam-tcg/shared'
import { RoomManager } from '../lobby/RoomManager'
import { GameSession } from '../game/GameSession'
import { cardRegistry } from '@kam-tcg/card-data'

function buildDefaultDeck(): string[] {
  const allIds = cardRegistry.getAll().map((c) => c.id)
  const deck: string[] = []
  for (let i = 0; i < 40; i++) {
    deck.push(allIds[i % allIds.length])
  }
  return deck
}

export function handleMessage(
  raw: string,
  playerIndex: number,
  roomManager: RoomManager,
  gameSessions: Map<string, GameSession>,
  currentRoomId: string | null,
  send: (msg: string) => void
): { roomId: string | null; playerIndex: number } {
  let msg: ClientMessage
  try {
    msg = JSON.parse(raw) as ClientMessage
  } catch {
    send(JSON.stringify({ type: 'error', code: 'INVALID_JSON', message: 'Invalid message format' }))
    return { roomId: currentRoomId, playerIndex }
  }

  switch (msg.type) {
    case 'create_room': {
      const roomId = roomManager.createRoom(msg.maxPlayers)
      const assignedIndex = roomManager.joinRoom(roomId, { playerIndex: -1, send })
      send(JSON.stringify({ type: 'room_state', roomId, players: 1, maxPlayers: msg.maxPlayers }))
      return { roomId, playerIndex: assignedIndex }
    }

    case 'join_room': {
      const assignedIndex = roomManager.joinRoom(msg.roomId, { playerIndex: -1, send })
      if (assignedIndex < 0) {
        send(JSON.stringify({ type: 'error', code: 'ROOM_FULL', message: 'Room is full or does not exist' }))
        return { roomId: currentRoomId, playerIndex }
      }
      const room = roomManager.getRoom(msg.roomId)
      if (room && room.players.length >= room.maxPlayers) {
        roomManager.startVote(msg.roomId)
        roomManager.broadcast(msg.roomId, { type: 'vote_start', vote: room.voteState })
      }
      send(JSON.stringify({
        type: 'room_state',
        roomId: msg.roomId,
        players: room?.players.length ?? 2,
        maxPlayers: room?.maxPlayers ?? 2,
      }))
      return { roomId: msg.roomId, playerIndex: assignedIndex }
    }

    case 'vote': {
      if (!currentRoomId) return { roomId: null, playerIndex }
      roomManager.recordVote(currentRoomId, playerIndex, msg.choice)
      const room = roomManager.getRoom(currentRoomId)
      if (room && Object.keys(room.voteState?.votes ?? {}).length >= room.players.length) {
        const winner = roomManager.resolveVote(currentRoomId)
        roomManager.broadcast(currentRoomId, { type: 'vote_result', winner })

        const deckTemplates = room.players.map(() => buildDefaultDeck())
        const session = new GameSession(currentRoomId, room.players, deckTemplates)
        gameSessions.set(currentRoomId, session)
        session.start()
      }
      return { roomId: currentRoomId, playerIndex }
    }

    case 'mulligan': {
      if (!currentRoomId) return { roomId: null, playerIndex }
      const session = gameSessions.get(currentRoomId)
      if (session) session.handleMulligan(playerIndex, msg.cardIds)
      return { roomId: currentRoomId, playerIndex }
    }

    case 'mulligan_done': {
      if (!currentRoomId) return { roomId: null, playerIndex }
      const session = gameSessions.get(currentRoomId)
      if (session) session.handleMulligan(playerIndex, [])
      return { roomId: currentRoomId, playerIndex }
    }

    case 'action': {
      if (!currentRoomId) return { roomId: null, playerIndex }
      const session = gameSessions.get(currentRoomId)
      if (session) session.handleAction(playerIndex, msg.action, msg.payload)
      return { roomId: currentRoomId, playerIndex }
    }

    case 'prompt_response': {
      if (!currentRoomId) return { roomId: null, playerIndex }
      if (msg.promptId === 'mulligan') {
        const session = gameSessions.get(currentRoomId)
        if (session) session.handleMulligan(playerIndex, (msg.response as string[]) || [])
        return { roomId: currentRoomId, playerIndex }
      }
      const session = gameSessions.get(currentRoomId)
      if (session) {
        const response = msg.response as Record<string, unknown> | null
        if (response?.action) {
          session.handleAction(playerIndex, response.action as string, response.payload)
        }
      }
      return { roomId: currentRoomId, playerIndex }
    }

    default:
      return { roomId: currentRoomId, playerIndex }
  }
}
