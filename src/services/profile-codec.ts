import type { Limits } from '../config/constants.ts'
import {
  ATTACK_LIMITS,
  GEAR_BONUS_PERCENT_LIMITS,
  PERCENT,
  PROFILE_DEFAULTS,
  PROFILE_VERSION,
  ULTIMATE_SHARE_PERCENT_LIMITS,
} from '../config/constants.ts'
import type { PlayerProfile } from '../domain/profile.ts'
import type { GameData } from '../domain/stigma.ts'
import { asNumber, asRecord, asString } from '../lib/parse.ts'

export function createDefaultProfile(data: GameData): PlayerProfile {
  return {
    career: data.careers[0]?.id ?? '',
    ...PROFILE_DEFAULTS,
    equippedId: null,
    levels: {},
  }
}

export function serializeProfile(profile: PlayerProfile): string {
  return JSON.stringify({ version: PROFILE_VERSION, ...profile })
}

/** Returns null for anything that is not a valid profile of the current version. */
export function parseProfile(data: GameData, text: string): PlayerProfile | null {
  try {
    const raw = asRecord(JSON.parse(text), 'profile')
    const career = asString(raw['career'], 'career')
    if (raw['version'] !== PROFILE_VERSION || !data.careers.some(({ id }) => id === career)) {
      return null
    }
    const maxLevels = new Map(data.stigmas.map(({ id, maxLevel }) => [String(id), maxLevel]))
    return {
      career,
      attack: asWithin(raw['attack'], ATTACK_LIMITS),
      gearMonsterBonus: asWithin(raw['gearMonsterBonus'], toRatio(GEAR_BONUS_PERCENT_LIMITS)),
      ultimateShare: asWithin(raw['ultimateShare'], toRatio(ULTIMATE_SHARE_PERCENT_LIMITS)),
      equippedId: raw['equippedId'] === null ? null : asNumber(raw['equippedId'], 'equippedId'),
      levels: asLevels(raw['levels'], maxLevels),
    }
  } catch {
    return null
  }
}

function toRatio({ min, max }: Limits): Limits {
  return { min: min / PERCENT, max: max / PERCENT }
}

function asWithin(input: unknown, { min, max }: Limits): number {
  const value = asNumber(input, 'value')
  if (value < min || value > max) throw new Error('out of range')
  return value
}

/** Levels by stigma id. Ultimates that no longer exist are dropped. */
function asLevels(input: unknown, maxById: ReadonlyMap<string, number>): Record<string, number> {
  const levels: Record<string, number> = {}
  for (const [id, value] of Object.entries(asRecord(input, 'levels'))) {
    const max = maxById.get(id)
    if (max === undefined) continue
    const level = asWithin(value, { min: 0, max })
    if (!Number.isInteger(level)) throw new Error('not a level')
    levels[id] = level
  }
  return levels
}
