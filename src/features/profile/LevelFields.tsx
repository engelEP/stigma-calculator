import { FieldSection } from '../../components/ui/FieldSection.tsx'
import { IconLabel } from '../../components/ui/IconLabel.tsx'
import { NumberField } from '../../components/ui/NumberField.tsx'
import type { PlayerProfile } from '../../domain/profile.ts'
import { getCareerStigmas, getLevel } from '../../domain/profile.ts'
import type { GameData } from '../../domain/stigma.ts'
import { getStigmaLabel } from '../../i18n/stigma-texts.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { getStigmaIconUrl } from '../../lib/stigma-icon.ts'

interface Props {
  data: GameData
  profile: PlayerProfile
  onChange: (changes: Partial<PlayerProfile>) => void
}

/** One bordered section for each tier of ultimates. */
export function LevelFields({ data, profile, onChange }: Props) {
  const i18n = useI18n()
  const texts = i18n.messages.profile
  const stigmas = getCareerStigmas(data, profile.career)
  const tiers = [...new Set(stigmas.map(({ tier }) => tier))]
  return (
    <section className="space-y-3">
      <div>
        <h3 className="font-semibold">{texts.levels}</h3>
        <p className="text-sm text-muted">{texts.levelsHint}</p>
      </div>
      {tiers.map((tier) => (
        <FieldSection key={tier} title={texts.tier(tier)}>
          {stigmas
            .filter((stigma) => stigma.tier === tier)
            .map((stigma) => (
              <NumberField
                key={stigma.id}
                layout="inline"
                label={
                  <IconLabel src={getStigmaIconUrl(stigma)} size="md">
                    {getStigmaLabel(stigma, i18n)}
                  </IconLabel>
                }
                value={getLevel(profile, stigma)}
                min={0}
                max={stigma.maxLevel}
                onChange={(level) => {
                  onChange({ levels: { ...profile.levels, [stigma.id]: level } })
                }}
              />
            ))}
        </FieldSection>
      ))}
    </section>
  )
}
