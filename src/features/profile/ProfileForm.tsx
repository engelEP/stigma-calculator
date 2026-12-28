import { Card } from '../../components/ui/Card.tsx'
import { FieldSection } from '../../components/ui/FieldSection.tsx'
import { NumberField } from '../../components/ui/NumberField.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { ATTACK_LIMITS } from '../../config/constants.ts'
import type { PlayerProfile } from '../../domain/profile.ts'
import { getEquipped, getOwnedPveStigmas } from '../../domain/profile.ts'
import type { GameData } from '../../domain/stigma.ts'
import { PowerType } from '../../domain/stigma.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { EstimateFields } from './EstimateFields.tsx'
import { LevelFields } from './LevelFields.tsx'

interface Props {
  data: GameData
  profile: PlayerProfile
  onChange: (changes: Partial<PlayerProfile>) => void
}

export function ProfileForm({ data, profile, onChange }: Props) {
  const { messages } = useI18n()
  const texts = messages.profile
  const owned = getOwnedPveStigmas(data, profile)
  const equipped = getEquipped(data, profile)

  return (
    <Card title={texts.title}>
      <FieldSection title={texts.basics}>
        <Select
          label={texts.career}
          value={profile.career}
          options={data.careers.map(({ id, name }) => ({ value: id, label: name }))}
          onChange={(career) => {
            onChange({ career })
          }}
        />
        <NumberField
          label={texts.attack}
          value={profile.attack}
          {...ATTACK_LIMITS}
          onChange={(attack) => {
            onChange({ attack })
          }}
        />
      </FieldSection>
      <LevelFields data={data} profile={profile} onChange={onChange} />
      {equipped && (
        <Select
          label={texts.equipped}
          value={String(equipped.id)}
          options={owned.map(({ id, name }) => ({ value: String(id), label: name }))}
          onChange={(id) => {
            onChange({ equippedId: Number(id) })
          }}
        />
      )}
      {equipped?.powerType === PowerType.Damage && (
        <EstimateFields profile={profile} onChange={onChange} />
      )}
    </Card>
  )
}
