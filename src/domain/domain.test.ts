import { describe, expect, it } from 'vitest'
import { GAME_DATA } from '../data/game-data.ts'
import { getExperienceBetween } from './experience.ts'
import { findFirstLevel } from './levels.ts'
import { findPowerCrossover, getPower } from './power.ts'
import type { PlayerProfile } from './profile.ts'
import { getRecommendation, getUpgradeOptions, GoalStatus } from './recommendation.ts'
import type { Stigma } from './stigma.ts'
import { STAT_IDS, STAT_UNITS, StatUnit } from './stats.ts'
import { getStat } from './stigma.ts'
import { findOvertakeLevel, getDoubt, getGain, getScore } from './score.ts'

const ATTACK = 100_000
const ATTACK_RANGE = [5_000, 20_000, 50_000, 100_000, 200_000, 500_000]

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

describe('doubtful parts of the hit', () => {
  it('belong to ultimates that exist and deal damage', () => {
    const doubtful = GAME_DATA.stigmas.filter((stigma) => getDoubt(stigma))
    expect(new Set(doubtful.map(({ name }) => name)).size).toBe(9)
    for (const stigma of doubtful) expect(stigma.powerType).toBe('damage')
  })
})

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

describe('score', () => {
  const at = (stigma: Stigma, level: number) => ({ stigma, level })

  it('is the hit with the bonus of the ultimate itself', () => {
    expect(getScore(at(molten, 45), ATTACK)).toBeCloseTo(10_710_000 * 1.82)
  })

  it('tells which one deals more and when the other one would', () => {
    const current = at(molten, 45)
    expect(getGain(current, at(infernal, 19), ATTACK)).toBeCloseTo(0.059, 3)
    expect(getGain(current, at(infernal, 10), ATTACK)).toBeLessThan(0)
    const level = findOvertakeLevel(at(infernal, 1), current, ATTACK) ?? 0
    expect(getGain(current, at(infernal, level), ATTACK)).toBeGreaterThan(0)
    expect(getGain(current, at(infernal, level - 1), ATTACK)).toBeLessThanOrEqual(0)
    expect(findOvertakeLevel(current, at(infernal, 19), ATTACK)).toBeNull()
  })
})

describe('recommendation', () => {
  it('puts the one with more total damage first', () => {
    const rank = (level: number) =>
      getRecommendation(
        GAME_DATA,
        createProfile({ levels: { [molten.id]: 45, [infernal.id]: level }, equippedId: molten.id }),
      )?.ranking.map(({ stigma }) => stigma)
    expect(rank(19)).toEqual([infernal, molten])
    expect(rank(10)).toEqual([molten, infernal])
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
    expect(result?.equipped.stigma).toBe(total)
    expect(result?.ranking.map(({ stigma }) => stigma)).toEqual([total])
    expect(result?.excluded).toEqual([orb])
  })

  it('always leaves at least one for every class and slot', () => {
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
      expect(result?.equipped.stigma).toBe(stigma)
      expect(result?.ranking.length).toBeGreaterThan(0)
    }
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
  })

  it('marks exactly the goals that experience cannot reach', () => {
    const cap = GAME_DATA.trainedLevelCap
    const goals = GAME_DATA.stigmas
      .filter(({ kind }) => kind === 'pve')
      .flatMap((equipped) => {
        const levels = { [equipped.id]: equipped.maxLevel }
        const profile = createProfile({ career: equipped.career, equippedId: equipped.id, levels })
        return getUpgradeOptions(GAME_DATA, profile).flatMap(({ power, total, withoutLoss }) => [
          power,
          total,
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

describe('doubtful parts of the hit', () => {
  it('belong to ultimates that exist and deal damage', () => {
    const doubtful = GAME_DATA.stigmas.filter((stigma) => getDoubt(stigma))
    expect(new Set(doubtful.map(({ name }) => name)).size).toBe(9)
    for (const stigma of doubtful) expect(stigma.powerType).toBe('damage')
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
