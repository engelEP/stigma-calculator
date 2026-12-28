import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { createFormatter } from '../lib/format.ts'
import { loadLocale, saveLocale } from '../services/locale-storage.ts'
import type { Locale } from './locales.ts'
import { DEFAULT_LOCALE, isLocale, LOCALES } from './locales.ts'
import { I18nContext } from './useI18n.ts'

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = loadLocale()
    return isLocale(saved) ? saved : DEFAULT_LOCALE
  })
  const { messages } = LOCALES[locale]

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = messages.app.title
  }, [locale, messages])

  return (
    <I18nContext
      value={{
        locale,
        messages,
        format: createFormatter(locale),
        setLocale: (next) => {
          setLocale(next)
          saveLocale(next)
        },
      }}
    >
      {children}
    </I18nContext>
  )
}
