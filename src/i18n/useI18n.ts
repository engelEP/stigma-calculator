import { createContext, use } from 'react'
import type { Formatter } from '../lib/format.ts'
import type { Messages } from './en.ts'
import type { Locale } from './locales.ts'

export interface I18n {
  readonly locale: Locale
  readonly messages: Messages
  readonly format: Formatter
  readonly setLocale: (locale: Locale) => void
}

export const I18nContext = createContext<I18n | null>(null)

/** Texts and number formats of the chosen language. */
export function useI18n(): I18n {
  const i18n = use(I18nContext)
  if (!i18n) throw new Error('useI18n needs an I18nProvider')
  return i18n
}
