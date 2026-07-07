import { ClientMessage, ServerMessage } from '@kam-tcg/shared'

type MessageHandler = (msg: ServerMessage) => void

export class GameWebSocket {
  private ws: WebSocket | null = null
  private handlers: Set<MessageHandler> = new Set()

  connect(url: string): void {
    this.ws = new WebSocket(url)

    this.ws.onmessage = (event) => {
      const msg: ServerMessage = JSON.parse(event.data)
      for (const handler of this.handlers) {
        handler(msg)
      }
    }

    this.ws.onclose = () => {
      console.log('Disconnected from server')
    }

    this.ws.onerror = (err) => {
      console.error('WebSocket error:', err)
    }
  }

  send(msg: ClientMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg))
    }
  }

  onMessage(handler: MessageHandler): void {
    this.handlers.add(handler)
  }

  disconnect(): void {
    this.ws?.close()
    this.ws = null
  }
}
