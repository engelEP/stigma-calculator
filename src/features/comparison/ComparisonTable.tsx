import type { Column } from '../../components/ui/DataTable.tsx'
import { DataTable } from '../../components/ui/DataTable.tsx'
import { DeltaValue } from '../../components/ui/DeltaValue.tsx'
import { getPower, getPowerPerEnergy } from '../../domain/power.ts'
import { LOWER_IS_BETTER, STAT_IDS } from '../../domain/stats.ts'
import type { Stigma } from '../../domain/stigma.ts'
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
      render: (row) => row.format(row.candidate),
    },
    {
      id: 'difference',
      header: texts.difference,
      render: (row) => {
        const difference = row.candidate - row.current
        return (
          <DeltaValue
            value={difference}
            text={withSign(difference, row.format(difference))}
            lowerIsBetter={row.lowerIsBetter}
          />
        )
      },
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

  const createRow = (
    id: string,
    label: string,
    getValue: (stigma: Stigma, level: number, attack: number) => number,
  ): Row => ({
    id,
    label,
    current: getValue(current.stigma, current.level, attack),
    candidate: getValue(candidate.stigma, candidate.level, attack),
    lowerIsBetter: false,
    // Short, so that the table fits on a phone. The rows below give the exact parts.
    format: format.compact,
  })
  return [
    createRow('power', texts.power[powerType], getPower),
    createRow('powerPerEnergy', texts.powerPerEnergy, getPowerPerEnergy),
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
