import type { Assumptions } from './assumptions.ts'
import { ASSUMPTIONS } from './assumptions.ts'
import type { BreakEven, Contender } from './break-even.ts'
import { getBreakEven, getRestFromShare, getTotalDamage } from './break-even.ts'
import { getExperienceBetween } from './experience.ts'
import { findFirstLevel } from './levels.ts'
import { getPower } from './power.ts'
import type { PlayerProfile } from './profile.ts'
import { getCareerStigmas, getEquipped, getOwnedPveStigmas, getLevel } from './profile.ts'
import type { GameData, Stigma, StigmaAtLevel } from './stigma.ts'
import { areComparable, getStat, PowerType, StigmaKind } from './stigma.ts'

export interface RankedStigma extends StigmaAtLevel {
  /** Difference with the equipped ultimate: 0.1 means 10% better. */
  readonly gain: number
}

export interface Recommendation {
  readonly equipped: Stigma
  /** Best first. Always includes the equipped ultimate. */
  readonly ranking: readonly RankedStigma[]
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
  /** More damage or healing per cast. Needs no assumptions. */
  readonly power: Goal
  /** Better overall, given how much damage comes from the ultimate. */
  readonly overall: Goal
  /** More power without losing any bonus against monsters. */
  readonly withoutLoss: Goal
}

export function getContender(stigma: Stigma, level: number, attack: number): Contender {
  return {
    power: getPower(stigma, level, attack),
    monsterBonus: getStat(stigma, 'monsterDamageBonus', level),
  }
}

/** Condition for `candidate` to replace `current`, both at the levels of the player. */
export function getSwitchCondition(
  profile: PlayerProfile,
  current: StigmaAtLevel,
  candidate: StigmaAtLevel,
  { gearMonsterBonus }: Assumptions = ASSUMPTIONS,
): BreakEven {
  return getBreakEven(
    getContender(current.stigma, current.level, profile.attack),
    getContender(candidate.stigma, candidate.level, profile.attack),
    gearMonsterBonus,
  )
}

type Scorer = (stigma: Stigma, level: number) => number

/** All the ultimates being compared share the power type of the equipped one. */
function createScorer(
  { attack }: PlayerProfile,
  equipped: Stigma,
  equippedLevel: number,
  { gearMonsterBonus, ultimateShare }: Assumptions = ASSUMPTIONS,
): Scorer {
  switch (equipped.powerType) {
    case PowerType.Healing:
      return (stigma, level) => getPower(stigma, level, attack)
    case PowerType.None:
      return (stigma, level) =>
        getTotalDamage(getContender(stigma, level, attack), 1, gearMonsterBonus)
    case PowerType.Damage: {
      const equippedPower = getPower(equipped, equippedLevel, attack)
      const rest = getRestFromShare(equippedPower, ultimateShare)
      return (stigma, level) =>
        getTotalDamage(getContender(stigma, level, attack), rest, gearMonsterBonus)
    }
  }
}

export function getRecommendation(
  data: GameData,
  profile: PlayerProfile,
  assumptions: Assumptions = ASSUMPTIONS,
): Recommendation | null {
  const equipped = getEquipped(data, profile)
  if (!equipped) return null

  const levelOf = (stigma: Stigma) => getLevel(profile, stigma)
  const score = createScorer(profile, equipped, levelOf(equipped), assumptions)
  const equippedScore = score(equipped, levelOf(equipped))
  const owned = getOwnedPveStigmas(data, profile)

  const ranking = owned
    .filter((stigma) => areComparable(stigma, equipped))
    .map((stigma): RankedStigma => {
      const level = levelOf(stigma)
      return { stigma, level, gain: score(stigma, level) / equippedScore - 1 }
    })
    // On a tie, the equipped one goes first: there is no reason to switch.
    .sort(
      (a, b) => b.gain - a.gain || Number(b.stigma === equipped) - Number(a.stigma === equipped),
    )

  return {
    equipped,
    ranking,
    excluded: owned.filter((stigma) => !areComparable(stigma, equipped)),
  }
}

/**
 * Estimated gain of switching at any two levels. The other attacks of the player
 * stay as they are now, because trying another level does not change them.
 */
export function getOverallGain(
  data: GameData,
  profile: PlayerProfile,
  current: StigmaAtLevel,
  candidate: StigmaAtLevel,
): number {
  const equipped = getEquipped(data, profile)
  const score =
    equipped && areComparable(equipped, current.stigma)
      ? createScorer(profile, equipped, getLevel(profile, equipped))
      : createScorer(profile, current.stigma, current.level)
  return score(candidate.stigma, candidate.level) / score(current.stigma, current.level) - 1
}

/** What each other ultimate needs in order to replace the equipped one. */
export function getUpgradeOptions(
  data: GameData,
  profile: PlayerProfile,
): readonly UpgradeOption[] {
  const equipped = getEquipped(data, profile)
  if (!equipped) return []

  const equippedLevel = getLevel(profile, equipped)
  const score = createScorer(profile, equipped, equippedLevel)
  const equippedScore = score(equipped, equippedLevel)
  const target = getContender(equipped, equippedLevel, profile.attack)

  const hasMorePower = (stigma: Stigma, level: number) =>
    getContender(stigma, level, profile.attack).power > target.power
  const isBetterOverall = (stigma: Stigma, level: number) => score(stigma, level) > equippedScore
  const isBetterWithoutLoss = (stigma: Stigma, level: number) => {
    const { power, monsterBonus } = getContender(stigma, level, profile.attack)
    return (
      power >= target.power &&
      monsterBonus >= target.monsterBonus &&
      (power > target.power || monsterBonus > target.monsterBonus)
    )
  }

  return getCareerStigmas(data, profile.career)
    .filter(
      (stigma) =>
        stigma.kind === StigmaKind.Pve && stigma !== equipped && areComparable(stigma, equipped),
    )
    .map((stigma) => {
      const level = getLevel(profile, stigma)
      const goal = (isEnough: (stigma: Stigma, level: number) => boolean) =>
        getGoal(data, stigma, level, (candidate) => isEnough(stigma, candidate))
      return {
        stigma,
        level,
        power: goal(hasMorePower),
        overall: goal(isBetterOverall),
        withoutLoss: goal(isBetterWithoutLoss),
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
