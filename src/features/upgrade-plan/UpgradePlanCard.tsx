import { Callout } from '../../components/ui/Callout.tsx'
import { Card } from '../../components/ui/Card.tsx'
import type { Column } from '../../components/ui/DataTable.tsx'
import { DataTable } from '../../components/ui/DataTable.tsx'
import { IconLabel } from '../../components/ui/IconLabel.tsx'
import type { PlayerProfile } from '../../domain/profile.ts'
import { getEquipped, getLevel } from '../../domain/profile.ts'
import type { UpgradeOption } from '../../domain/recommendation.ts'
import { getUpgradeOptions, GoalStatus } from '../../domain/recommendation.ts'
import type { GameData } from '../../domain/stigma.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { getStigmaIconUrl } from '../../lib/stigma-icon.ts'
import { GoalValue } from './GoalValue.tsx'

/** Under this width the titles of the goals would break into several lines. */
const STACK_BELOW = 640

interface Props {
  data: GameData
  profile: PlayerProfile
}

export function UpgradePlanCard({ data, profile }: Props) {
  const texts = useI18n().messages.upgrade
  const equipped = getEquipped(data, profile)
  if (!equipped) {
    return (
      <Card title={texts.title}>
        <Callout>{texts.empty}</Callout>
      </Card>
    )
  }

  const goals = texts.goals[equipped.powerType]
  const canWin = (option: UpgradeOption) =>
    goals.some(({ id }) => option[id].status !== GoalStatus.Unreachable)
  const options = getUpgradeOptions(data, profile)
  const useful = options.filter(canWin)
  const useless = options.filter((option) => !canWin(option))

  const columns: readonly Column<UpgradeOption>[] = [
    {
      id: 'name',
      header: texts.name,
      render: ({ stigma, level }) => (
        <IconLabel src={getStigmaIconUrl(stigma)}>
          <span className="block">{stigma.name}</span>
          <span className="block font-normal text-muted">
            {level > 0 ? texts.now(level) : texts.notOwned}
          </span>
        </IconLabel>
      ),
    },
    ...goals.map(({ id, title, note, help }) => ({
      id,
      header: title,
      note,
      help,
      render: (option: UpgradeOption) => (
        <GoalValue
          goal={option[id]}
          isReasonToSwitch={option.overall.status === GoalStatus.Reached}
        />
      ),
    })),
  ]

  return (
    <Card
      title={texts.title}
      description={texts.description(equipped.name, getLevel(profile, equipped))}
    >
      {useful.length === 0 ? (
        <Callout>{texts.none}</Callout>
      ) : (
        <>
          <DataTable
            caption={texts.title}
            columns={columns}
            rows={useful}
            stackBelow={STACK_BELOW}
            getRowId={({ stigma }) => stigma.id}
          />
          {useless.length > 0 && (
            <p className="text-sm text-muted">
              {texts.useless(useless.map(({ stigma }) => stigma.name).join(', '))}
            </p>
          )}
          <p className="text-sm text-muted">{texts.experienceNote}</p>
        </>
      )}
    </Card>
  )
}
