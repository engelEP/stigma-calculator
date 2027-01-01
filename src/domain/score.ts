import { findFirstLevel } from './levels.ts'
import { getPower } from './power.ts'
import type { Stigma, StigmaAtLevel } from './stigma.ts'
import { getStat, PowerType } from './stigma.ts'

/**
 * The number that decides which ultimate is better. It uses nothing but the
 * values of the ultimate and the attack of the player.
 */
export function getScore({ stigma, level }: StigmaAtLevel, attack: number): number {
  const bonus = getStat(stigma, 'monsterDamageBonus', level)
  switch (stigma.powerType) {
    case PowerType.Damage:
      return getPower(stigma, level, attack) * (1 + bonus)
    case PowerType.Healing:
      return getPower(stigma, level, attack)
    case PowerType.None:
      return bonus
  }
}

/** Change when `candidate` replaces `current`: 0.1 is 10% more. */
export function getGain(current: StigmaAtLevel, candidate: StigmaAtLevel, attack: number): number {
  return getScore(candidate, attack) / getScore(current, attack) - 1
}

/** First level, from the one it has, at which `behind` is better than `ahead`. */
export function findOvertakeLevel(
  behind: StigmaAtLevel,
  ahead: StigmaAtLevel,
  attack: number,
): number | null {
  const target = getScore(ahead, attack)
  return findFirstLevel(
    behind.level,
    behind.stigma.maxLevel,
    (level) => getScore({ ...behind, level }, attack) > target,
  )
}

/** Why a part of the hit may not get the bonus of its own ultimate. */
export const DoubtReason = {
  /** It lands before the bonus is granted. */
  Before: 'before',
  /** It lands when the bonus ends. */
  After: 'after',
  /** The bonus is for the companion. */
  Companion: 'companion',
} as const
export type DoubtReason = (typeof DoubtReason)[keyof typeof DoubtReason]

export interface Doubt {
  /** Part of the hit, as a ratio. It is the same at every level. */
  readonly share: number
  readonly reason: DoubtReason
}

/**
 * Taken from the descriptions of the game, which do not say whether that part
 * gets the bonus. The rest of the ultimates grant it before they hit.
 */
const DOUBTS: Readonly<Record<string, Doubt>> = {
  'Void Magic': { share: 1, reason: DoubtReason.Before },
  'Molten Demon Zone': { share: 0.2, reason: DoubtReason.Before },
  'Crimson Claw Quake': { share: 0.4, reason: DoubtReason.Before },
  'Lionheart Gravitum': { share: 0.2, reason: DoubtReason.After },
  'Expert Lionheart Gravitum': { share: 0.18, reason: DoubtReason.After },
  'Infernal Thunder Prison': { share: 0.15, reason: DoubtReason.After },
  // The bonus lasts 5 of the 6 seconds of the attack.
  'Shadowlight Waltz': { share: 0.167, reason: DoubtReason.After },
  'Cat Stargate': { share: 1, reason: DoubtReason.Companion },
  'Expert Cat Stargate': { share: 1, reason: DoubtReason.Companion },
}

export function getDoubt({ name }: Stigma): Doubt | undefined {
  return DOUBTS[name]
}

/** Total damage if the doubtful part of the hit does not get the bonus. */
export function getCautiousTotal(option: StigmaAtLevel, attack: number): number {
  const { stigma, level } = option
  const share = getDoubt(stigma)?.share ?? 0
  return share * getPower(stigma, level, attack) + (1 - share) * getScore(option, attack)
}
