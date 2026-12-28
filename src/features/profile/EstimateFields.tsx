import { Disclosure } from '../../components/ui/Disclosure.tsx'
import { NumberField } from '../../components/ui/NumberField.tsx'
import {
  GEAR_BONUS_PERCENT_LIMITS,
  PERCENT,
  ULTIMATE_SHARE_PERCENT_LIMITS,
} from '../../config/constants.ts'
import type { PlayerProfile } from '../../domain/profile.ts'
import { useI18n } from '../../i18n/useI18n.ts'

interface Props {
  profile: PlayerProfile
  onChange: (changes: Partial<PlayerProfile>) => void
}

/** Values that only the overall estimate needs. */
export function EstimateFields({ profile, onChange }: Props) {
  const { messages } = useI18n()
  const texts = messages.profile
  return (
    <Disclosure title={texts.advanced} hint={texts.advancedHint}>
      <NumberField
        label={texts.share}
        hint={texts.shareHint}
        unit={messages.number.percentUnit}
        value={Math.round(profile.ultimateShare * PERCENT)}
        {...ULTIMATE_SHARE_PERCENT_LIMITS}
        onChange={(percent) => {
          onChange({ ultimateShare: percent / PERCENT })
        }}
      />
      <NumberField
        label={texts.gearBonus}
        hint={texts.gearBonusHint}
        unit={messages.number.percentUnit}
        value={Math.round(profile.gearMonsterBonus * PERCENT)}
        {...GEAR_BONUS_PERCENT_LIMITS}
        onChange={(percent) => {
          onChange({ gearMonsterBonus: percent / PERCENT })
        }}
      />
    </Disclosure>
  )
}
