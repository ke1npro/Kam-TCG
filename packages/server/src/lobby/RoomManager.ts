import { VoteState } from '@kam-tcg/shared'

interface PlayerConnection {
  playerIndex: number
  send: (msg: string) => void
}

interface Room {
  id: string
  maxPlayers: number
  players: PlayerConnection[]
  voteState: VoteState | null
  gameStarted: boolean
}

export class RoomManager {
  private rooms: Map<string, Room> = new Map()
  private roomCounter = 0

  createRoom(maxPlayers: number): string {
    this.roomCounter++
    const id = `room_${this.roomCounter}`
    this.rooms.set(id, {
      id,
      maxPlayers,
      players: [],
      voteState: null,
      gameStarted: false,
    })
    return id
  }

  joinRoom(roomId: string, connection: PlayerConnection): number {
    const room = this.rooms.get(roomId)
    if (!room || room.players.length >= room.maxPlayers || room.gameStarted) {
      return -1
    }
    connection.playerIndex = room.players.length
    room.players.push(connection)
    return connection.playerIndex
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId)
  }

  startVote(roomId: string): void {
    const room = this.rooms.get(roomId)
    if (!room) return
    room.voteState = {
      type: 'coinflip',
      votes: {},
    }
  }

  recordVote(roomId: string, playerIndex: number, choice: string): void {
    const room = this.rooms.get(roomId)
    if (!room?.voteState) return
    room.voteState.votes[playerIndex] = choice
  }

  resolveVote(roomId: string): number | null {
    const room = this.rooms.get(roomId)
    if (!room?.voteState) return null

    const votes = Object.values(room.voteState.votes)
    const playerVotes = votes.filter((v) => v.startsWith('player_'))
    const coinFlipVotes = votes.filter((v) => v === 'coinflip')

    if (playerVotes.length > coinFlipVotes.length) {
      const target = playerVotes[0]
      return parseInt(target.replace('player_', ''), 10)
    }

    return Math.random() < 0.5 ? 0 : 1
  }

  broadcast(roomId: string, message: object): void {
    const room = this.rooms.get(roomId)
    if (!room) return
    const json = JSON.stringify(message)
    for (const player of room.players) {
      player.send(json)
    }
  }
}
