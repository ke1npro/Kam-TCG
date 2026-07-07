import { createServer } from 'http'
import { readFileSync, existsSync } from 'fs'
import { extname, join } from 'path'
import { WebSocketServer } from 'ws'
import { RoomManager } from './lobby/RoomManager'
import { handleMessage } from './ws/handlers'
import { GameSession } from './game/GameSession'

const PORT = parseInt(process.env.PORT || '3000', 10)

// ── Servir archivos estáticos del cliente ──
const CLIENT_DIST = join(process.cwd(), 'packages/client/dist')

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

const server = createServer((req, res) => {
  let url = req.url || '/'
  if (url === '/') url = '/index.html'

  const filePath = join(CLIENT_DIST, url)

  if (!existsSync(filePath)) {
    res.writeHead(404)
    res.end('Not found')
    return
  }

  const ext = extname(filePath)
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'

  try {
    const content = readFileSync(filePath)
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(content)
  } catch {
    res.writeHead(500)
    res.end('Server error')
  }
})

// ── WebSocket ──
const wss = new WebSocketServer({ server })
const roomManager = new RoomManager()
const gameSessions = new Map<string, GameSession>()

console.log(`Kam TCG Server running on http://localhost:${PORT}`)

wss.on('connection', (ws) => {
  let playerIndex = -1
  let currentRoomId: string | null = null

  const send = (msg: string) => {
    if (ws.readyState === ws.OPEN) {
      ws.send(msg)
    }
  }

  ws.on('message', (raw) => {
    const data = raw.toString()
    const result = handleMessage(data, playerIndex, roomManager, gameSessions, currentRoomId, send)
    if (result) {
      currentRoomId = result.roomId
      if (result.playerIndex !== undefined && result.playerIndex >= 0) {
        playerIndex = result.playerIndex
      }
    }
  })

  ws.on('close', () => {
    console.log(`Player ${playerIndex} disconnected`)
  })

  ws.on('error', () => {})
})
