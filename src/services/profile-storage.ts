import { PROFILE_STORAGE_KEY } from '../config/constants.ts'
import type { PlayerProfile } from '../domain/profile.ts'
import type { GameData } from '../domain/stigma.ts'
import { parseProfile, serializeProfile } from './profile-codec.ts'

/** The browser may block storage; the application still works without it. */
export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, serializeProfile(profile))
  } catch (error) {
    console.warn('The profile could not be saved', error)
  }
}

export function loadProfile(data: GameData): PlayerProfile | null {
  try {
    return parseProfile(data, localStorage.getItem(PROFILE_STORAGE_KEY) ?? '')
  } catch {
    return null
  }
}

export function clearProfile(): void {
  localStorage.removeItem(PROFILE_STORAGE_KEY)
}
