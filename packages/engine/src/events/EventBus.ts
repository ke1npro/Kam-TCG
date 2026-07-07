import { GameEventType } from '@kam-tcg/shared'

type EventHandler = (data: Record<string, unknown>) => void

export class EventBus {
  private handlers: Map<GameEventType, EventHandler[]> = new Map()

  on(event: GameEventType, handler: EventHandler): void {
    const existing = this.handlers.get(event) || []
    existing.push(handler)
    this.handlers.set(event, existing)
  }

  off(event: GameEventType, handler: EventHandler): void {
    const existing = this.handlers.get(event)
    if (!existing) return
    this.handlers.set(
      event,
      existing.filter((h) => h !== handler)
    )
  }

  emit(event: GameEventType, data: Record<string, unknown>): void {
    const handlers = this.handlers.get(event)
    if (!handlers) return
    for (const handler of handlers) {
      handler(data)
    }
  }

  clear(): void {
    this.handlers.clear()
  }
}
