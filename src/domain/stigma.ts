import type { StatId } from './stats.ts'

export const StigmaKind = { Pve: 'pve', Pvp: 'pvp' } as const
export type StigmaKind = (typeof StigmaKind)[keyof typeof StigmaKind]

/** What the ultimate itself does: `None` covers those that only grant bonuses. */
export const PowerType = { Damage: 'damage', Healing: 'healing', None: 'none' } as const
export type PowerType = (typeof PowerType)[keyof typeof PowerType]

/** Values with a different basis cannot be compared with each other. */
export const PowerBasis = { Total: 'total', PerOrb: 'perOrb' } as const
export type PowerBasis = (typeof PowerBasis)[keyof typeof PowerBasis]

export interface Stigma {
  readonly id: number
  readonly name: string
  readonly career: string
  readonly slot: number
  readonly tier: number
  readonly kind: StigmaKind
  readonly powerType: PowerType
  readonly powerBasis: PowerBasis
  readonly maxLevel: number
  /** Values by level; index 0 is level 1. A missing stat is 0 at every level. */
  readonly stats: Readonly<Partial<Record<StatId, readonly number[]>>>
}

export interface StigmaAtLevel {
  readonly stigma: Stigma
  readonly level: number
}

export interface Career {
  readonly id: string
  readonly name: string
}

export interface GameData {
  readonly patchDate: string
  readonly trainedLevelCap: number
  /** Accumulated experience; index 0 is level 1. */
  readonly experience: readonly number[]
  readonly careers: readonly Career[]
  readonly stigmas: readonly Stigma[]
}

export function getStat(stigma: Stigma, stat: StatId, level: number): number {
  return stigma.stats[stat]?.[level - 1] ?? 0
}

export function areComparable(a: Stigma, b: Stigma): boolean {
  return a.powerType === b.powerType && a.powerBasis === b.powerBasis
}
