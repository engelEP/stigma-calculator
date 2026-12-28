import { LOCALE_STORAGE_KEY } from '../config/constants.ts'

/** The browser may block storage; the default language is used then. */
export function loadLocale(): string | null {
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY)
  } catch {
    return null
  }
}

export function saveLocale(locale: string): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch (error) {
    console.warn('The language could not be saved', error)
  }
}
