import { Callout } from '../../components/ui/Callout.tsx'
import { Card } from '../../components/ui/Card.tsx'
import type { Column } from '../../components/ui/DataTable.tsx'
import { DataTable } from '../../components/ui/DataTable.tsx'
import { DeltaValue } from '../../components/ui/DeltaValue.tsx'
import { IconLabel } from '../../components/ui/IconLabel.tsx'
import { ASSUMPTIONS } from '../../domain/assumptions.ts'
import { getPower } from '../../domain/power.ts'
import type { PlayerProfile } from '../../domain/profile.ts'
import type { RankedStigma, Recommendation } from '../../domain/recommendation.ts'
import { getRecommendation, getSwitchCondition } from '../../domain/recommendation.ts'
import type { GameData } from '../../domain/stigma.ts'
import { PowerType } from '../../domain/stigma.ts'
import { describeSwitch } from '../../i18n/stigma-texts.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { getStigmaIconUrl } from '../../lib/stigma-icon.ts'

interface Props {
  data: GameData
  profile: PlayerProfile
}

export function RecommendationCard({ data, profile }: Props) {
  const { messages } = useI18n()
  const recommendation = getRecommendation(data, profile)
  return (
    <Card title={messages.recommendation.title}>
      {recommendation ? (
        <Result recommendation={recommendation} profile={profile} />
      ) : (
        <Callout>{messages.recommendation.empty}</Callout>
      )}
    </Card>
  )
}

interface ResultProps {
  recommendation: Recommendation
  profile: PlayerProfile
}

function Result({ recommendation, profile }: ResultProps) {
  const i18n = useI18n()
  const { messages, format } = i18n
  const texts = messages.recommendation
  const { equipped, ranking, excluded } = recommendation
  const best = ranking[0]
  const shouldSwitch = best && best.stigma !== equipped

  const current = ranking.find(({ stigma }) => stigma === equipped)
  const rival = ranking.find(({ stigma }) => stigma !== equipped)
  const powerOf = ({ stigma, level }: RankedStigma) => getPower(stigma, level, profile.attack)
  const hitsHarderOnly = current && rival && rival.gain < 0 && powerOf(rival) > powerOf(current)

  const columns: readonly Column<RankedStigma>[] = [
    {
      id: 'name',
      header: texts.name,
      render: ({ stigma }) => <IconLabel src={getStigmaIconUrl(stigma)}>{stigma.name}</IconLabel>,
    },
    { id: 'level', header: texts.level, render: ({ level }) => level },
    {
      id: 'gain',
      header: texts.difference[equipped.powerType],
      render: ({ stigma, gain }) =>
        stigma === equipped ? (
          texts.equipped
        ) : (
          <DeltaValue value={gain} text={format.signedPercent(gain)} />
        ),
    },
  ]

  return (
    <>
      <div aria-live="polite">
        <p className="text-2xl font-semibold text-balance">
          {shouldSwitch ? texts.switchTo(best.stigma.name) : texts.keep(equipped.name)}
        </p>
        <p className="mt-1 text-muted">
          {shouldSwitch
            ? texts.gain(format.signedPercent(best.gain))
            : rival
              ? texts.best
              : texts.onlyOne}
        </p>
      </div>
      {current && rival && equipped.powerType === PowerType.Damage && (
        <p>
          {hitsHarderOnly && (
            <>{texts.strongerHitOnly(rival.stigma.name, format.percent(-rival.gain))} </>
          )}
          {describeSwitch(getSwitchCondition(profile, current, rival), rival.stigma, i18n)}
        </p>
      )}
      {rival && (
        <DataTable
          caption={texts.ranking}
          columns={columns}
          rows={ranking}
          getRowId={({ stigma }) => stigma.id}
        />
      )}
      {excluded.length > 0 && (
        <p className="text-sm text-muted">
          {texts.excluded(excluded.map(({ name }) => name).join(', '))}
        </p>
      )}
      <Callout>
        {messages.assumptions[equipped.powerType]}
        {equipped.powerType === PowerType.Damage && (
          <>
            {' '}
            {texts.basis(
              format.percent(ASSUMPTIONS.ultimateShare),
              format.signedPercent(ASSUMPTIONS.gearMonsterBonus),
            )}
          </>
        )}
      </Callout>
    </>
  )
}
