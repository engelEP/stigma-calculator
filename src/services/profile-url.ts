import { PROFILE_URL_PARAM } from '../config/constants.ts'
import type { PlayerProfile } from '../domain/profile.ts'
import type { GameData } from '../domain/stigma.ts'
import { parseProfile, serializeProfile } from './profile-codec.ts'

/** The profile goes after `#`, a part of the address that is never sent to a server. */
export function createProfileUrl(profile: PlayerProfile, baseUrl: string): string {
  const url = new URL(baseUrl)
  url.hash = new URLSearchParams({
    [PROFILE_URL_PARAM]: btoa(serializeProfile(profile)),
  }).toString()
  return url.toString()
}

export function readProfileUrl(data: GameData, address: string): PlayerProfile | null {
  const encoded = new URLSearchParams(new URL(address).hash.slice(1)).get(PROFILE_URL_PARAM)
  if (!encoded) return null
  try {
    return parseProfile(data, atob(encoded))
  } catch {
    return null
  }
}

/** Once edited, the profile is no longer the one that was shared. */
export function clearProfileUrl(): void {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
}
