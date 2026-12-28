import type { Messages } from './en.ts'
import { en } from './en.ts'
import { es } from './es.ts'
import { pt } from './pt.ts'

export const Locale = { English: 'en', Spanish: 'es', Portuguese: 'pt' } as const
export type Locale = (typeof Locale)[keyof typeof Locale]

export const DEFAULT_LOCALE: Locale = Locale.English

/** To add a language: a new `Locale`, its file and its entry here. */
export const LOCALES: Record<Locale, { name: string; messages: Messages }> = {
  [Locale.English]: { name: 'English', messages: en },
  [Locale.Spanish]: { name: 'Español', messages: es },
  [Locale.Portuguese]: { name: 'Português', messages: pt },
}

export function isLocale(value: string | null): value is Locale {
  return value !== null && Object.hasOwn(LOCALES, value)
}
