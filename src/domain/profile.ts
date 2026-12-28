import type { GameData, Stigma } from './stigma.ts'
import { StigmaKind } from './stigma.ts'

/** Everything the player enters. Ratios are written as 0.5 for 50%. */
export interface PlayerProfile {
  readonly career: string
  readonly attack: number
  /** Bonus against monsters from gear and other sources. */
  readonly gearMonsterBonus: number
  /** Part of the total damage that comes from the equipped ultimate. */
  readonly ultimateShare: number
  readonly equippedId: number | null
  /** Level shown in the game, with any bonus included, by stigma id. A missing one is not owned. */
  readonly levels: Readonly<Record<string, number>>
}

export function getLevel(profile: PlayerProfile, stigma: Stigma): number {
  return profile.levels[stigma.id] ?? 0
}

export function getCareerStigmas(data: GameData, career: string): readonly Stigma[] {
  return data.stigmas.filter((stigma) => stigma.career === career)
}

export function getOwnedPveStigmas(data: GameData, profile: PlayerProfile): readonly Stigma[] {
  return getCareerStigmas(data, profile.career).filter(
    (stigma) => stigma.kind === StigmaKind.Pve && getLevel(profile, stigma) > 0,
  )
}

/** The chosen ultimate or, if it is not owned, the most advanced one that is. */
export function getEquipped(data: GameData, profile: PlayerProfile): Stigma | undefined {
  const owned = getOwnedPveStigmas(data, profile)
  return owned.find((stigma) => stigma.id === profile.equippedId) ?? owned.at(-1)
}
