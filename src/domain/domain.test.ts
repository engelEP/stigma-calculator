import { describe, expect, it } from 'vitest'
import { GAME_DATA } from '../data/game-data.ts'
import { getBreakEven, getRestFromShare, getTotalDamage, SwitchVerdict } from './break-even.ts'
import { getExperienceBetween } from './experience.ts'
import { findFirstLevel } from './levels.ts'
import { findPowerCrossover, getPower } from './power.ts'
import type { PlayerProfile } from './profile.ts'
import {
  getContender,
  getOverallGain,
  getRecommendation,
  getUpgradeOptions,
  GoalStatus,
} from './recommendation.ts'
import type { Stigma } from './stigma.ts'
import { STAT_IDS, STAT_UNITS, StatUnit } from './stats.ts'
import { getStat } from './stigma.ts'

const ATTACK = 100_000
const ATTACK_RANGE = [5_000, 20_000, 50_000, 100_000, 200_000, 500_000]
const GEAR_BONUS = 0.5

function find(career: string, slot: number): Stigma {
  const stigma = GAME_DATA.stigmas.find((item) => item.career === career && item.slot === slot)
  if (!stigma) throw new Error(`missing ${career} ${slot}`)
  return stigma
}

function createProfile(overrides: Partial<PlayerProfile> = {}): PlayerProfile {
  return {
    career: 'berserker',
    attack: ATTACK,
    equippedId: null,
    levels: {},
    ...overrides,
  }
}

const molten = find('berserker', 7)
const infernal = find('berserker', 8)
const bonusOf = (stigma: Stigma, level: number) => getStat(stigma, 'monsterDamageBonus', level)

describe('game data', () => {
  it('has the 88 ultimates of the 11 classes', () => {
    expect(GAME_DATA.stigmas).toHaveLength(88)
    expect(GAME_DATA.careers).toHaveLength(11)
    expect(new Set(GAME_DATA.stigmas.map(({ id }) => id)).size).toBe(88)
  })

  it('resolves the exceptions of the raw data', () => {
    expect(getStat(find('berserker', 2), 'damageRatio', 50)).toBe(22.88)
    expect(getStat(find('spirit-master', 6), 'damageRatio', 50)).toBe(31.56)
    expect(getStat(find('twinstar', 5), 'damageRatio', 50)).toBe(55.92)
  })
})

describe('power', () => {
  it('matches the reference cases', () => {
    expect(getPower(molten, 45, ATTACK)).toBe(10_710_000)
    for (const attack of ATTACK_RANGE) {
      expect(findPowerCrossover(infernal, molten, 45, attack)).toBe(5)
    }
    expect(findPowerCrossover(find('ninja', 4), find('ninja', 2), 50, ATTACK)).toBeNull()
  })

  it('crosses the monster bonus at other levels', () => {
    const cross = (enough: (level: number) => boolean) => findFirstLevel(1, 50, enough)
    expect(cross((level) => bonusOf(infernal, level) >= bonusOf(molten, 45))).toBe(40)
    expect(cross((level) => bonusOf(infernal, level) > bonusOf(molten, 45))).toBe(45)
    expect(cross((level) => bonusOf(infernal, level) >= bonusOf(molten, 44))).toBe(35)
    const [waltz, abyss] = [find('twinstar', 7), find('twinstar', 8)]
    expect(cross((level) => bonusOf(abyss, level) > bonusOf(waltz, 45))).toBeNull()
  })
})

describe('experience', () => {
  it('matches the reference cases', () => {
    expect(getExperienceBetween(GAME_DATA, 17, 35)).toBe(88_300)
    expect(getExperienceBetween(GAME_DATA, 44, 45)).toBe(10_400)
    expect(getExperienceBetween(GAME_DATA, 0, 1)).toBe(0)
    expect(getExperienceBetween(GAME_DATA, 44, 50)).toBe(10_400)
  })
})

describe('break-even', () => {
  const current = getContender(molten, 44, ATTACK)

  it('matches the reference case', () => {
    const result = getBreakEven(current, getContender(infernal, 17, ATTACK), GEAR_BONUS)
    if (result.verdict !== SwitchVerdict.AboveShare) throw new Error(result.verdict)
    expect(result.share).toBeCloseTo(0.446, 3)
  })

  it('gives the same total damage exactly at the share', () => {
    const candidate = getContender(infernal, 17, ATTACK)
    const result = getBreakEven(current, candidate, GEAR_BONUS)
    if (!('share' in result)) throw new Error(result.verdict)
    const rest = getRestFromShare(current.power, result.share)
    expect(
      getTotalDamage(candidate, rest, GEAR_BONUS) / getTotalDamage(current, rest, GEAR_BONUS),
    ).toBeCloseTo(1)
  })

  it('recognizes clear winners, losers and weak ultimates with a large bonus', () => {
    const base = { power: 100, monsterBonus: 0.5 }
    const verdict = (power: number, monsterBonus: number) =>
      getBreakEven(base, { power, monsterBonus }, 0).verdict
    expect(verdict(120, 0.5)).toBe(SwitchVerdict.Always)
    expect(verdict(100, 0.6)).toBe(SwitchVerdict.Always)
    expect(verdict(100, 0.5)).toBe(SwitchVerdict.Never)
    expect(verdict(80, 0.4)).toBe(SwitchVerdict.Never)
    expect(verdict(120, 0.4)).toBe(SwitchVerdict.AboveShare)
    expect(verdict(50, 0.8)).toBe(SwitchVerdict.BelowShare)
  })
})

describe('recommendation', () => {
  const levels = { [molten.id]: 44, [infernal.id]: 17 }
  const bestWith = (ultimateShare: number) =>
    getRecommendation(GAME_DATA, createProfile({ levels, equippedId: molten.id }), {
      gearMonsterBonus: GEAR_BONUS,
      ultimateShare,
    })?.ranking[0]?.stigma

  it('depends on how much damage comes from the ultimate', () => {
    expect(bestWith(0.3)).toBe(molten)
    expect(bestWith(0.6)).toBe(infernal)
  })

  it('returns nothing when no ultimate is owned', () => {
    expect(getRecommendation(GAME_DATA, createProfile())).toBeNull()
    expect(getUpgradeOptions(GAME_DATA, createProfile())).toEqual([])
  })

  it('does not compare healing per orb with total healing', () => {
    const [orb, total] = [find('priest', 2), find('priest', 4)]
    const result = getRecommendation(
      GAME_DATA,
      createProfile({ career: 'priest', levels: { [orb.id]: 10, [total.id]: 10 } }),
    )
    expect(result?.equipped).toBe(total)
    expect(result?.ranking.map(({ stigma }) => stigma)).toEqual([total])
    expect(result?.excluded).toEqual([orb])
  })

  it('gives finite results for every class and slot', () => {
    for (const stigma of GAME_DATA.stigmas.filter(({ kind }) => kind === 'pve')) {
      const levels = Object.fromEntries(
        GAME_DATA.stigmas
          .filter(({ career }) => career === stigma.career)
          .map(({ id }) => [id, 20]),
      )
      const profile = createProfile({
        career: stigma.career,
        equippedId: stigma.id,
        levels,
      })
      const result = getRecommendation(GAME_DATA, profile)
      expect(result?.equipped).toBe(stigma)
      for (const { gain } of result?.ranking ?? []) expect(gain).toSatisfy(Number.isFinite)
    }
  })
})

describe('overall gain at any level', () => {
  it('matches the recommendation at the levels of the player', () => {
    const profile = createProfile({
      levels: { [molten.id]: 44, [infernal.id]: 17 },
      equippedId: molten.id,
    })
    const gainAt = (level: number) =>
      getOverallGain(GAME_DATA, profile, { stigma: molten, level: 44 }, { stigma: infernal, level })
    const ranked = getRecommendation(GAME_DATA, profile)?.ranking
    expect(gainAt(17)).toBeCloseTo(ranked?.find(({ stigma }) => stigma === infernal)?.gain ?? NaN)
    // The same level that the upgrade plan gives as the first one that is better overall.
    expect(gainAt(19)).toBeLessThanOrEqual(0)
    expect(gainAt(20)).toBeGreaterThan(0)
  })
})

describe('upgrade options', () => {
  it('says which level replaces the equipped ultimate and its cost', () => {
    const profile = createProfile({
      levels: { [molten.id]: 44, [infernal.id]: 17 },
      equippedId: molten.id,
    })
    const option = getUpgradeOptions(GAME_DATA, profile).find(({ stigma }) => stigma === infernal)
    expect(option?.withoutLoss).toEqual({
      status: GoalStatus.Reachable,
      level: 35,
      experience: 88_300,
      needsBonus: false,
    })
    expect(option?.power).toEqual({ status: GoalStatus.Reached })
    expect(option?.overall).toMatchObject({ status: GoalStatus.Reachable, level: 20 })
  })

  it('marks exactly the goals that experience cannot reach', () => {
    const cap = GAME_DATA.trainedLevelCap
    const goals = GAME_DATA.stigmas
      .filter(({ kind }) => kind === 'pve')
      .flatMap((equipped) => {
        const levels = { [equipped.id]: equipped.maxLevel }
        const profile = createProfile({ career: equipped.career, equippedId: equipped.id, levels })
        return getUpgradeOptions(GAME_DATA, profile).flatMap(({ power, overall, withoutLoss }) => [
          power,
          overall,
          withoutLoss,
        ])
      })
      .filter((goal) => goal.status === GoalStatus.Reachable)
    expect(goals.length).toBeGreaterThan(0)
    for (const goal of goals) expect(goal.needsBonus).toBe(goal.level > cap)
    expect(goals.some(({ needsBonus }) => needsBonus)).toBe(true)
  })

  it('detects unreachable goals', () => {
    const [weak, strong] = [find('ninja', 4), find('ninja', 2)]
    const profile = createProfile({
      career: 'ninja',
      levels: { [strong.id]: 50 },
      equippedId: strong.id,
    })
    const option = getUpgradeOptions(GAME_DATA, profile).find(({ stigma }) => stigma === weak)
    expect(option?.withoutLoss).toEqual({ status: GoalStatus.Unreachable })
  })
})

describe('game data', () => {
  it('has the critical damage that the game describes', () => {
    expect(getStat(find('berserker', 6), 'critDamage', 50)).toBe(0.29)
  })

  it('has no percentage in points where a ratio is expected', () => {
    // Damage and healing are the only ones that reach thousands of percent.
    const unlimited = /Ratio$/
    const highest = 3
    for (const stat of STAT_IDS) {
      if (STAT_UNITS[stat] !== StatUnit.Ratio || unlimited.test(stat)) continue
      for (const stigma of GAME_DATA.stigmas) {
        expect(getStat(stigma, stat, stigma.maxLevel), stat).toBeLessThan(highest)
      }
    }
  })
})
