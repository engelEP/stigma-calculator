import { findFirstLevel } from './levels.ts'
import type { StatId } from './stats.ts'
import type { Stigma } from './stigma.ts'
import { getStat, PowerType } from './stigma.ts'

const POWER_STATS: Record<PowerType, { ratio: StatId; flat: StatId } | null> = {
  [PowerType.Damage]: { ratio: 'damageRatio', flat: 'flatDamage' },
  [PowerType.Healing]: { ratio: 'healingRatio', flat: 'flatHealing' },
  [PowerType.None]: null,
}

/** Damage or healing per cast, before any bonus. */
export function getPower(stigma: Stigma, level: number, attack: number): number {
  const stats = POWER_STATS[stigma.powerType]
  if (!stats || level === 0) return 0
  return getStat(stigma, stats.ratio, level) * attack + getStat(stigma, stats.flat, level)
}

export function getPowerPerEnergy(stigma: Stigma, level: number, attack: number): number {
  const cost = getStat(stigma, 'energyCost', level)
  return cost === 0 ? 0 : getPower(stigma, level, attack) / cost
}

/** First level of `candidate` that is stronger than `current` at `currentLevel`. */
export function findPowerCrossover(
  candidate: Stigma,
  current: Stigma,
  currentLevel: number,
  attack: number,
): number | null {
  const target = getPower(current, currentLevel, attack)
  return findFirstLevel(
    1,
    candidate.maxLevel,
    (level) => getPower(candidate, level, attack) > target,
  )
}
