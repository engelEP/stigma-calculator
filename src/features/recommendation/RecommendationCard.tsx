import { useState } from 'react'
import { Callout } from '../../components/ui/Callout.tsx'
import { Card } from '../../components/ui/Card.tsx'
import type { Column } from '../../components/ui/DataTable.tsx'
import { DataTable } from '../../components/ui/DataTable.tsx'
import { DeltaValue } from '../../components/ui/DeltaValue.tsx'
import { IconLabel } from '../../components/ui/IconLabel.tsx'
import { SegmentedControl } from '../../components/ui/SegmentedControl.tsx'
import { getPower } from '../../domain/power.ts'
import type { PlayerProfile } from '../../domain/profile.ts'
import type { Recommendation } from '../../domain/recommendation.ts'
import { getRecommendation } from '../../domain/recommendation.ts'
import { getGain, getScore } from '../../domain/score.ts'
import type { GameData, StigmaAtLevel } from '../../domain/stigma.ts'
import { getStat, PowerType } from '../../domain/stigma.ts'
import { describeResult } from '../../i18n/stigma-texts.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { getStigmaIconUrl } from '../../lib/stigma-icon.ts'
import { CalculationSteps } from './CalculationSteps.tsx'

/** Under this width the columns do not fit. */
const STACK_BELOW = 420

const View = { Result: 'result', Calculation: 'calculation' } as const

const toSegment = (value: string, label: string) => ({ value, label, fullName: label })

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

function Result({ recommendation: { equipped, ranking, excluded }, profile }: ResultProps) {
  const i18n = useI18n()
  const { messages, format } = i18n
  const texts = messages.recommendation
  const { powerType } = equipped.stigma
  const { attack } = profile
  const isEquipped = ({ stigma }: StigmaAtLevel) => stigma === equipped.stigma
  const best = ranking[0] ?? equipped
  const rival = isEquipped(best) ? ranking[1] : best

  const [view, setView] = useState<string>(View.Result)
  const isCalculation = rival && powerType === PowerType.Damage && view === View.Calculation

  const power = ({ stigma, level }: StigmaAtLevel) =>
    format.compact(getPower(stigma, level, attack))
  const bonus = ({ stigma, level }: StigmaAtLevel) =>
    format.percent(getStat(stigma, 'monsterDamageBonus', level))
  const total = (option: StigmaAtLevel) => format.compact(getScore(option, attack))
  /** The value that decides, with its difference from the equipped one. */
  const withGain = (render: (option: StigmaAtLevel) => string) => (option: StigmaAtLevel) => {
    const gain = getGain(equipped, option, attack)
    return (
      <>
        <span className="block">{render(option)}</span>
        {!isEquipped(option) && <DeltaValue value={gain} text={format.signedPercent(gain)} />}
      </>
    )
  }
  const bonusColumn = { id: 'bonus', header: texts.bonus, render: bonus }
  const valueColumns: Record<PowerType, readonly Column<StigmaAtLevel>[]> = {
    [PowerType.Damage]: [
      { id: 'power', header: texts.power.damage, render: power },
      bonusColumn,
      { id: 'total', header: messages.result.total, render: withGain(total) },
    ],
    [PowerType.Healing]: [
      { id: 'power', header: texts.power.healing, render: withGain(power) },
      bonusColumn,
    ],
    [PowerType.None]: [bonusColumn],
  }
  const columns: readonly Column<StigmaAtLevel>[] = [
    {
      id: 'name',
      header: texts.name,
      render: (option) => (
        <IconLabel src={getStigmaIconUrl(option.stigma)}>
          <span className="block">{option.stigma.name}</span>
          <span className="block font-normal text-muted">
            {messages.comparison.atLevel(option.level)}
            {isEquipped(option) && ` · ${texts.equipped}`}
          </span>
        </IconLabel>
      ),
    },
    ...valueColumns[powerType],
  ]

  return (
    <>
      <div aria-live="polite">
        <p className="text-2xl font-semibold text-balance">
          {isEquipped(best) ? texts.keep(best.stigma.name) : texts.switchTo(best.stigma.name)}
        </p>
        <p className="mt-1 text-muted">
          {rival ? describeResult(equipped, rival, attack, i18n) : texts.onlyOne}
        </p>
      </div>
      {rival && powerType === PowerType.Damage && (
        <SegmentedControl
          label={messages.calculation.title}
          value={view}
          segments={[
            toSegment(View.Result, messages.calculation.result),
            toSegment(View.Calculation, messages.calculation.title),
          ]}
          onChange={setView}
        />
      )}
      {isCalculation ? (
        <CalculationSteps equipped={equipped} rival={rival} attack={attack} />
      ) : (
        <>
          {rival && (
            <DataTable
              caption={texts.options}
              columns={columns}
              rows={ranking}
              stackBelow={STACK_BELOW}
              getRowId={({ stigma }) => stigma.id}
            />
          )}
          <Callout>{messages.notes[powerType]}</Callout>
        </>
      )}
      {excluded.length > 0 && (
        <p className="text-sm text-muted">
          {texts.excluded(excluded.map(({ name }) => name).join(', '))}
        </p>
      )}
    </>
  )
}
