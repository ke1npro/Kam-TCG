import {
  CardInstance,
  PlayerState,
  Zone,
} from '@kam-tcg/shared'

export class ZoneManager {
  moveCard(card: CardInstance, toZone: Zone, players: PlayerState[]): void {
    const fromZone = card.zone
    const owner = players[card.ownerIndex]

    this.removeFromZone(card, fromZone, owner)
    card.zone = toZone
    this.addToZone(card, toZone, owner)
  }

  private removeFromZone(card: CardInstance, zone: Zone, player: PlayerState): void {
    const zoneMap: Record<Zone, keyof PlayerState> = {
      [Zone.Deck]: 'deck',
      [Zone.Hand]: 'hand',
      [Zone.UnitField]: 'unitField',
      [Zone.SupportField]: 'supportField',
      [Zone.Graveyard]: 'graveyard',
    }
    const key = zoneMap[zone]
    const arr = player[key] as CardInstance[]
    const idx = arr.findIndex((c) => c.instanceId === card.instanceId)
    if (idx !== -1) arr.splice(idx, 1)
  }

  private addToZone(card: CardInstance, zone: Zone, player: PlayerState): void {
    const zoneMap: Record<Zone, keyof PlayerState> = {
      [Zone.Deck]: 'deck',
      [Zone.Hand]: 'hand',
      [Zone.UnitField]: 'unitField',
      [Zone.SupportField]: 'supportField',
      [Zone.Graveyard]: 'graveyard',
    }
    const key = zoneMap[zone]
    const arr = player[key] as CardInstance[]
    arr.push(card)
  }

  shuffleDeck(player: PlayerState): void {
    for (let i = player.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[player.deck[i], player.deck[j]] = [player.deck[j], player.deck[i]]
    }
  }

  drawCards(player: PlayerState, count: number): CardInstance[] {
    const drawn: CardInstance[] = []
    for (let i = 0; i < count; i++) {
      const card = player.deck.shift()
      if (!card) break
      card.zone = Zone.Hand
      player.hand.push(card)
      drawn.push(card)
    }
    return drawn
  }
}
