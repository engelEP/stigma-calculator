export interface Limits {
  readonly min: number
  readonly max: number
}

export const PERCENT = 100

/** What the form accepts. */
export const ATTACK_LIMITS: Limits = { min: 1, max: 10_000_000 }

export const PROFILE_DEFAULTS = { attack: 100_000 } as const

/** Increase it when the stored format changes. Other versions are discarded. */
export const PROFILE_VERSION = 3
export const PROFILE_STORAGE_KEY = 'stigma-calculator.profile'
export const PROFILE_URL_PARAM = 'profile'

export const LOCALE_STORAGE_KEY = 'stigma-calculator.locale'
