import { getExperienceBetween } from './experience.ts'
import { findFirstLevel } from './levels.ts'
import { getPower } from './power.ts'
import type { PlayerProfile } from './profile.ts'
import { getCareerStigmas, getEquipped, getLevel, getOwnedPveStigmas } from './profile.ts'
import { getScore } from './score.ts'
import type { GameData, Stigma, StigmaAtLevel } from './stigma.ts'
import { areComparable, getStat, StigmaKind } from './stigma.ts'

export interface Recommendation {
  readonly equipped: StigmaAtLevel
  /** Every owned ultimate that can be compared, best first. Includes the equipped one. */
  readonly ranking: readonly StigmaAtLevel[]
  /** Owned, but measured in a way that cannot be compared with the equipped one. */
  readonly excluded: readonly Stigma[]
}

export const GoalStatus = {
  Reached: 'reached',
  Reachable: 'reachable',
  Unreachable: 'unreachable',
} as const

export type Goal =
  | { status: typeof GoalStatus.Reached | typeof GoalStatus.Unreachable }
  | { status: typeof GoalStatus.Reachable; level: number; experience: number; needsBonus: boolean }

export interface UpgradeOption extends StigmaAtLevel {
  /** More damage or healing per use. */
  readonly power: Goal
  /** Higher score: for damage, the hit with its bonus. */
  readonly total: Goal
  /** More power without losing any bonus against monsters. */
  readonly withoutLoss: Goal
}

export function getRecommendation(data: GameData, profile: PlayerProfile): Recommendation | null {
  const stigma = getEquipped(data, profile)
  if (!stigma) return null

  const withLevel = (owned: Stigma) => ({ stigma: owned, level: getLevel(profile, owned) })
  const equipped = withLevel(stigma)
  const owned = getOwnedPveStigmas(data, profile)
  const others = owned.filter((other) => other !== stigma && areComparable(other, stigma))

  return {
    equipped,
    // The equipped one goes first, so that it wins a tie: there is no reason to switch.
    ranking: [equipped, ...others.map(withLevel)].sort(
      (a, b) => getScore(b, profile.attack) - getScore(a, profile.attack),
    ),
    excluded: owned.filter((other) => !areComparable(other, stigma)),
  }
}

/** What each other ultimate needs in order to replace the equipped one. */
export function getUpgradeOptions(
  data: GameData,
  profile: PlayerProfile,
): readonly UpgradeOption[] {
  const equipped = getEquipped(data, profile)
  if (!equipped) return []

  const valuesOf = (stigma: Stigma, level: number) => ({
    power: getPower(stigma, level, profile.attack),
    bonus: getStat(stigma, 'monsterDamageBonus', level),
    score: getScore({ stigma, level }, profile.attack),
  })
  const target = valuesOf(equipped, getLevel(profile, equipped))

  return getCareerStigmas(data, profile.career)
    .filter(
      (stigma) =>
        stigma.kind === StigmaKind.Pve && stigma !== equipped && areComparable(stigma, equipped),
    )
    .map((stigma) => {
      const level = getLevel(profile, stigma)
      const goal = (isEnough: (values: typeof target) => boolean) =>
        getGoal(data, stigma, level, (next) => isEnough(valuesOf(stigma, next)))
      return {
        stigma,
        level,
        power: goal(({ power }) => power > target.power),
        total: goal(({ score }) => score > target.score),
        withoutLoss: goal(
          ({ power, bonus }) =>
            power >= target.power &&
            bonus >= target.bonus &&
            (power > target.power || bonus > target.bonus),
        ),
      }
    })
}

function getGoal(
  data: GameData,
  stigma: Stigma,
  level: number,
  isEnough: (level: number) => boolean,
): Goal {
  if (level > 0 && isEnough(level)) return { status: GoalStatus.Reached }
  const goalLevel = findFirstLevel(Math.max(level, 1), stigma.maxLevel, isEnough)
  if (goalLevel === null) return { status: GoalStatus.Unreachable }
  return {
    status: GoalStatus.Reachable,
    level: goalLevel,
    experience: getExperienceBetween(data, level, goalLevel),
    needsBonus: goalLevel > data.trainedLevelCap,
  }
}
