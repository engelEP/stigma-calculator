import { ArrowDown, ArrowUp, Equal } from 'lucide-react'
import { useI18n } from '../../i18n/useI18n.ts'

const ICON_SIZE = 14

const OUTCOME_CLASSES = {
  better: 'text-good',
  worse: 'text-bad',
  equal: 'text-muted',
} as const

interface Props {
  value: number
  text: string
  lowerIsBetter?: boolean
}

/** A difference, told by its sign, an icon, the color and a hidden text. */
export function DeltaValue({ value, text, lowerIsBetter = false }: Props) {
  const outcome = value === 0 ? 'equal' : value > 0 !== lowerIsBetter ? 'better' : 'worse'
  const { messages } = useI18n()
  const Icon = value === 0 ? Equal : value > 0 ? ArrowUp : ArrowDown
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap ${OUTCOME_CLASSES[outcome]}`}
    >
      <Icon size={ICON_SIZE} aria-hidden />
      {text}
      <span className="sr-only">({messages.delta[outcome]})</span>
    </span>
  )
}
