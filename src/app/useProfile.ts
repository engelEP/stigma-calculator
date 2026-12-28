import { useState } from 'react'
import type { PlayerProfile } from '../domain/profile.ts'
import type { GameData } from '../domain/stigma.ts'
import { createDefaultProfile } from '../services/profile-codec.ts'
import { loadProfile, saveProfile } from '../services/profile-storage.ts'
import { clearProfileUrl, readProfileUrl } from '../services/profile-url.ts'

/**
 * The only stored state. A shared link has priority, and does not replace the
 * saved profile until the user edits something.
 */
export function useProfile(data: GameData) {
  const [profile, setProfile] = useState(
    () =>
      readProfileUrl(data, window.location.href) ?? loadProfile(data) ?? createDefaultProfile(data),
  )

  function updateProfile(changes: Partial<PlayerProfile>) {
    const next = { ...profile, ...changes }
    setProfile(next)
    saveProfile(next)
    clearProfileUrl()
  }

  return { profile, updateProfile }
}
