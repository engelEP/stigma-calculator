import { Callout } from '../../components/ui/Callout.tsx'
import type { Column } from '../../components/ui/DataTable.tsx'
import { DataTable } from '../../components/ui/DataTable.tsx'
import { getPower } from '../../domain/power.ts'
import { getCautiousTotal, getDoubt, getScore } from '../../domain/score.ts'
import type { StigmaAtLevel } from '../../domain/stigma.ts'
import { getStat } from '../../domain/stigma.ts'
import { useI18n } from '../../i18n/useI18n.ts'

/** Under this width the formulas do not fit side by side. */
const STACK_BELOW = 560

interface Props {
  equipped: StigmaAtLevel
  rival: StigmaAtLevel
  attack: number
}

interface Step {
  id: string
  label: string
  value: (option: StigmaAtLevel) => string
  formula: (option: StigmaAtLevel) => string
}

/** The calculation of the total damage, step by step, with the real numbers. */
export function CalculationSteps({ equipped, rival, attack }: Props) {
  const { messages, format } = useI18n()
  const texts = messages.calculation
  const hit = ({ stigma, level }: StigmaAtLevel) => format.compact(getPower(stigma, level, attack))
  const bonus = ({ stigma, level }: StigmaAtLevel) =>
    format.percent(getStat(stigma, 'monsterDamageBonus', level))
  const total = (option: StigmaAtLevel) => format.compact(getScore(option, attack))

  /** Difference of the rival with the equipped one, for one way to get the total. */
  const compare = (getTotal: (option: StigmaAtLevel, attack: number) => number) => {
    const [from, to] = [getTotal(equipped, attack), getTotal(rival, attack)]
    return {
      gain: format.signedPercent(to / from - 1),
      formula: texts.division(format.compact(to), format.compact(from)),
    }
  }
  const difference = compare(getScore)
  const doubts = [equipped, rival].flatMap(({ stigma: { name }, stigma }) => {
    const doubt = getDoubt(stigma)
    return doubt ? [texts.doubt[doubt.reason](name, format.percent(doubt.share))] : []
  })

  const steps: Step[] = [
    {
      id: 'hit',
      label: texts.hit,
      value: hit,
      formula: ({ stigma, level }) =>
        texts.hitFormula(
          format.percent(getStat(stigma, 'damageRatio', level)),
          format.integer(attack),
          format.integer(getStat(stigma, 'flatDamage', level)),
        ),
    },
    {
      id: 'total',
      label: texts.total,
      value: total,
      formula: (option) => texts.totalFormula(hit(option), bonus(option)),
    },
    {
      id: 'difference',
      label: texts.difference,
      value: (option) => (option === rival ? difference.gain : texts.equipped),
      formula: (option) => (option === rival ? difference.formula : ''),
    },
  ]
  if (doubts.length > 0) {
    const cautious = compare(getCautiousTotal)
    steps.push({
      id: 'doubt',
      label: texts.withoutBonus,
      value: (option) => format.compact(getCautiousTotal(option, attack)),
      formula: (option) => (option === rival ? cautious.gain : ''),
    })
  }

  const toColumn = (option: StigmaAtLevel): Column<Step> => ({
    id: String(option.stigma.id),
    header: option.stigma.name,
    note: messages.comparison.atLevel(option.level),
    render: ({ value, formula }) => (
      <>
        <span className="block font-medium">{value(option)}</span>
        <span className="block text-xs text-muted">{formula(option)}</span>
      </>
    ),
  })

  return (
    <>
      <DataTable
        caption={texts.title}
        columns={[
          { id: 'step', header: texts.step, render: ({ label }) => label },
          toColumn(equipped),
          toColumn(rival),
        ]}
        rows={steps}
        getRowId={({ id }) => id}
        stackBelow={STACK_BELOW}
      />
      {doubts.length > 0 && (
        <Callout>
          {texts.doubtNote} {doubts.join(' ')}
        </Callout>
      )}
    </>
  )
}
