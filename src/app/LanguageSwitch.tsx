import { SegmentedControl } from '../components/ui/SegmentedControl.tsx'
import { isLocale, LOCALES } from '../i18n/locales.ts'
import { useI18n } from '../i18n/useI18n.ts'

const SEGMENTS = Object.entries(LOCALES).map(([value, { name }]) => ({
  value,
  label: value.toUpperCase(),
  fullName: name,
}))

export function LanguageSwitch() {
  const { locale, messages, setLocale } = useI18n()
  return (
    <SegmentedControl
      label={messages.app.language}
      value={locale}
      segments={SEGMENTS}
      onChange={(value) => {
        if (isLocale(value)) setLocale(value)
      }}
    />
  )
}
