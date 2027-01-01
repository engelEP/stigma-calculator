import type { Column } from '../../components/ui/DataTable.tsx'
import { DataTable } from '../../components/ui/DataTable.tsx'
import { DeltaValue } from '../../components/ui/DeltaValue.tsx'
import { getPower } from '../../domain/power.ts'
import { LOWER_IS_BETTER, STAT_IDS } from '../../domain/stats.ts'
import { areComparable, getStat, PowerType } from '../../domain/stigma.ts'
import type { I18n } from '../../i18n/useI18n.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { withSign } from '../../lib/format.ts'
import type { StigmaPair } from './pair.ts'

interface Props {
  pair: StigmaPair
  attack: number
}

interface Row {
  id: string
  label: string
  current: number
  candidate: number
  lowerIsBetter: boolean
  format: (value: number) => string
}

export function ComparisonTable({ pair, attack }: Props) {
  const i18n = useI18n()
  const texts = i18n.messages.comparison
  const { current, candidate } = pair
  const renderDifference = (row: Row) => {
    const difference = row.candidate - row.current
    return (
      <DeltaValue
        value={difference}
        text={withSign(difference, row.format(difference))}
        lowerIsBetter={row.lowerIsBetter}
      />
    )
  }
  const columns: readonly Column<Row>[] = [
    { id: 'stat', header: texts.stat, render: ({ label }) => label },
    {
      id: 'current',
      header: current.stigma.name,
      note: texts.atLevel(current.level),
      render: (row) => row.format(row.current),
    },
    {
      id: 'candidate',
      header: candidate.stigma.name,
      note: texts.atLevel(candidate.level),
      render: (row) => (
        <>
          {row.format(row.candidate)}
          <span className="block sm:hidden">{renderDifference(row)}</span>
        </>
      ),
    },
    {
      id: 'difference',
      header: texts.difference,
      isWideOnly: true,
      render: renderDifference,
    },
  ]

  return (
    <DataTable
      caption={texts.title}
      columns={columns}
      rows={[...createPowerRows(pair, attack, i18n), ...createStatRows(pair, i18n)]}
      getRowId={({ id }) => id}
    />
  )
}

function createPowerRows(
  { current, candidate }: StigmaPair,
  attack: number,
  { messages, format }: I18n,
): Row[] {
  const texts = messages.comparison
  const { powerType } = current.stigma
  if (powerType === PowerType.None || !areComparable(current.stigma, candidate.stigma)) return []

  return [
    {
      id: 'power',
      label: texts.power[powerType],
      current: getPower(current.stigma, current.level, attack),
      candidate: getPower(candidate.stigma, candidate.level, attack),
      lowerIsBetter: false,
      // Short, so that the table fits on a phone. The rows below give the exact parts.
      format: format.compact,
    },
  ]
}

/** Only the stats that at least one of the two has. */
function createStatRows({ current, candidate }: StigmaPair, { messages, format }: I18n): Row[] {
  return STAT_IDS.map((stat) => ({
    id: stat,
    label: messages.stats[stat],
    current: getStat(current.stigma, stat, current.level),
    candidate: getStat(candidate.stigma, stat, candidate.level),
    lowerIsBetter: LOWER_IS_BETTER.has(stat),
    format: (value: number) => format.stat(stat, value),
  })).filter((row) => row.current !== 0 || row.candidate !== 0)
}
