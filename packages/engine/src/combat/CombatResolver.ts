import { CardInstance, CombatPair } from '@kam-tcg/shared'
import { EventBus } from '../events/EventBus'

export class CombatResolver {
  private pendingAttackers: Map<string, { unit: CardInstance; playerIndex: number }> = new Map()
  private unblockedAttackers: Set<string> = new Set()

  constructor(private eventBus: EventBus) {}

  declareAttacker(unit: CardInstance, playerIndex: number): void {
    this.pendingAttackers.set(unit.instanceId, { unit, playerIndex })
  }

  resolveCombat(
    attackerId: string,
    blocker: CardInstance,
    blockerPlayerIndex: number
  ): CombatPair | null {
    const attackerEntry = this.pendingAttackers.get(attackerId)
    if (!attackerEntry) return null

    const { unit: attacker } = attackerEntry
    const atkStr = attacker.strength + this.getModifierSum(attacker, 'strength')
    const blkStr = blocker.strength + this.getModifierSum(blocker, 'strength')

    attacker.resistance -= blkStr
    blocker.resistance -= atkStr

    if (attacker.resistance <= 0) {
      this.eventBus.emit('UnitDestroyed', {
        instanceId: attacker.instanceId,
        playerIndex: attackerEntry.playerIndex,
      })
    }

    if (blocker.resistance <= 0) {
      this.eventBus.emit('UnitDestroyed', {
        instanceId: blocker.instanceId,
        playerIndex: blockerPlayerIndex,
      })
    }

    this.pendingAttackers.delete(attackerId)
    this.unblockedAttackers.delete(attackerId)

    return {
      attackerId,
      blockerId: blocker.instanceId,
      attackerPlayerIndex: attackerEntry.playerIndex,
      blockerPlayerIndex,
      damageToBlocker: atkStr,
      damageToAttacker: blkStr,
    }
  }

  passBlocker(attackerId: string): void {
    if (this.pendingAttackers.has(attackerId)) {
      this.unblockedAttackers.add(attackerId)
    }
  }

  resolveUnblocked(attackerId: string, targetPlayerIndex: number): number {
    const attackerEntry = this.pendingAttackers.get(attackerId)
    if (!attackerEntry) return 0

    const { unit: attacker } = attackerEntry
    const atkStr = attacker.strength + this.getModifierSum(attacker, 'strength')

    this.eventBus.emit('DamageDealt', {
      target: 'player',
      playerIndex: targetPlayerIndex,
      amount: atkStr,
      sourceId: attackerId,
    })

    this.pendingAttackers.delete(attackerId)
    this.unblockedAttackers.delete(attackerId)

    return atkStr
  }

  getPendingAttackers(): { unit: CardInstance; playerIndex: number }[] {
    return Array.from(this.pendingAttackers.values())
  }

  clear(): void {
    this.pendingAttackers.clear()
    this.unblockedAttackers.clear()
  }

  private getModifierSum(unit: CardInstance, stat: 'strength' | 'resistance'): number {
    return unit.modifiers
      .filter((m) => m.stat === stat || m.stat === 'both')
      .reduce((sum, m) => sum + (stat === 'strength' ? m.strengthDelta : m.resistanceDelta), 0)
  }
}
