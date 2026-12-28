import { beforeEach, describe, expect, it } from 'vitest'
import { PROFILE_STORAGE_KEY } from '../config/constants.ts'
import { GAME_DATA } from '../data/game-data.ts'
import type { PlayerProfile } from '../domain/profile.ts'
import { createDefaultProfile, parseProfile, serializeProfile } from './profile-codec.ts'
import { loadProfile, saveProfile } from './profile-storage.ts'
import { createProfileUrl, readProfileUrl } from './profile-url.ts'

const [stigma] = GAME_DATA.stigmas
if (!stigma) throw new Error('missing data')

const profile: PlayerProfile = {
  ...createDefaultProfile(GAME_DATA),
  attack: 250_000,
  equippedId: stigma.id,
  levels: { [stigma.id]: 44 },
}

beforeEach(() => {
  localStorage.clear()
})

describe('profile codec', () => {
  it.each([
    ['text that is not JSON', 'nope'],
    ['another version', serializeProfile(profile).replace('"version":3', '"version":2')],
    ['an unknown class', serializeProfile({ ...profile, career: 'wizard' })],
    ['a level above the maximum', serializeProfile({ ...profile, levels: { [stigma.id]: 99 } })],
    ['a fractional level', serializeProfile({ ...profile, levels: { [stigma.id]: 1.5 } })],
    ['no attack', serializeProfile({ ...profile, attack: 0 })],
  ])('rejects %s', (_, text) => {
    expect(parseProfile(GAME_DATA, text)).toBeNull()
  })

  it('keeps the levels of profiles saved with values that are no longer used', () => {
    const text = JSON.stringify({ version: 3, ...profile, gearMonsterBonus: 2, ultimateShare: 0.9 })
    expect(parseProfile(GAME_DATA, text)).toEqual(profile)
  })

  it('drops ultimates that no longer exist', () => {
    const text = serializeProfile({ ...profile, levels: { [stigma.id]: 44, 1: 3 } })
    expect(parseProfile(GAME_DATA, text)).toEqual(profile)
  })
})

describe('storage and link', () => {
  it('survive a round trip', () => {
    saveProfile(profile)
    expect(loadProfile(GAME_DATA)).toEqual(profile)
    const url = createProfileUrl(profile, 'https://example.com/app/')
    expect(url).toMatch(/^https:\/\/example\.com\/app\/#/)
    expect(readProfileUrl(GAME_DATA, url)).toEqual(profile)
  })

  it('ignore missing or damaged content', () => {
    expect(loadProfile(GAME_DATA)).toBeNull()
    localStorage.setItem(PROFILE_STORAGE_KEY, '{')
    expect(loadProfile(GAME_DATA)).toBeNull()
    expect(readProfileUrl(GAME_DATA, 'https://example.com/')).toBeNull()
    expect(readProfileUrl(GAME_DATA, 'https://example.com/#profile=%%%')).toBeNull()
  })
})
