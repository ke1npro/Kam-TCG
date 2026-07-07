import { CardTemplate } from '@kam-tcg/shared'
import { testCards } from './data/test-cards'

class CardRegistry {
  private cards: Map<string, CardTemplate> = new Map()

  constructor() {
    this.registerMany(testCards)
  }

  register(card: CardTemplate): void {
    this.cards.set(card.id, card)
  }

  registerMany(cards: CardTemplate[]): void {
    for (const card of cards) {
      this.register(card)
    }
  }

  get(id: string): CardTemplate | undefined {
    return this.cards.get(id)
  }

  getAll(): CardTemplate[] {
    return Array.from(this.cards.values())
  }

  getByType(type: string): CardTemplate[] {
    return this.getAll().filter((c) => c.type === type)
  }

  getByLevel(level: number): CardTemplate[] {
    return this.getAll().filter((c) => c.level === level)
  }
}

export const cardRegistry = new CardRegistry()
