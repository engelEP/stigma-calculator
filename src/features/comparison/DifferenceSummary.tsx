import { DeltaValue } from '../../components/ui/DeltaValue.tsx'
import { getPower } from '../../domain/power.ts'
import type { PlayerProfile } from '../../domain/profile.ts'
import { getOverallGain } from '../../domain/recommendation.ts'
import type { GameData } from '../../domain/stigma.ts'
import { areComparable, getStat, PowerType } from '../../domain/stigma.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import type { StigmaPair } from './pair.ts'

interface Props {
  data: GameData
  profile: PlayerProfile
  pair: StigmaPair
}

interface Item {
  id: string
  label: string
  difference: number
  text: string
  detail: string
}

/** What is gained and lost by switching, at the levels being tried. */
export function DifferenceSummary({ data, profile, pair: { current, candidate } }: Props) {
  const { messages, format } = useI18n()
  const texts = messages.simulation
  const { powerType } = current.stigma
  const comparable = areComparable(current.stigma, candidate.stigma)
  const items: Item[] = []

  if (comparable && powerType !== PowerType.None) {
    const from = getPower(current.stigma, current.level, profile.attack)
    const to = getPower(candidate.stigma, candidate.level, profile.attack)
    const gain = to / from - 1
    items.push({
      id: 'power',
      label: texts.power[powerType],
      difference: to - from,
      text: format.signedPercent(gain),
      detail: texts.change(format.compact(from), format.compact(to)),
    })
  }

  const fromBonus = getStat(current.stigma, 'monsterDamageBonus', current.level)
  const toBonus = getStat(candidate.stigma, 'monsterDamageBonus', candidate.level)
  const bonusDifference = toBonus - fromBonus
  items.push({
    id: 'bonus',
    label: messages.stats.monsterDamageBonus,
    difference: bonusDifference,
    text: format.signedPercent(bonusDifference),
    detail: texts.change(format.percent(fromBonus), format.percent(toBonus)),
  })

  if (comparable && powerType === PowerType.Damage) {
    const gain = getOverallGain(data, profile, current, candidate)
    items.push({
      id: 'overall',
      label: texts.overall,
      difference: gain,
      text: format.signedPercent(gain),
      detail: texts.estimate,
    })
  }

  return (
    <section aria-label={texts.title(candidate.stigma.name, current.stigma.name)}>
      <p className="mb-2 text-sm text-muted">
        {texts.title(candidate.stigma.name, current.stigma.name)}
      </p>
      <dl className="divide-y divide-line rounded-xl border border-line sm:grid sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
        {items.map(({ id, label, difference, text, detail }) => (
          <div
            key={id}
            className="flex items-center justify-between gap-3 p-3 sm:flex-col sm:items-start sm:justify-start sm:gap-1"
          >
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-right tabular-nums sm:text-left">
              <span className="block text-lg font-semibold">
                <DeltaValue value={difference} text={text} />
              </span>
              <span className="block text-xs whitespace-nowrap text-muted">{detail}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
