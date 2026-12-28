import { NumberField } from './NumberField.tsx'

const TONES = {
  first: { mark: 'bg-series-1', input: 'accent-series-1' },
  second: { mark: 'bg-series-2', input: 'accent-series-2' },
} as const

interface Props {
  label: string
  /** Shown next to the number, such as "Lv.". */
  unit: string
  value: number
  max: number
  tone: keyof typeof TONES
  onChange: (value: number) => void
}

/**
 * The same number, from 1 to `max`, as a field to type it and a slider to move
 * it. The color mark also works as the legend of a chart.
 */
export function LevelSlider({ label, unit, value, max, tone, onChange }: Props) {
  const { mark, input } = TONES[tone]
  return (
    <div className="text-sm">
      <NumberField
        layout="inline"
        label={
          <span className="flex items-center gap-2">
            <span className={`size-3 shrink-0 rounded-full ${mark}`} aria-hidden />
            <span>
              {label} <span className="font-normal text-muted">{unit}</span>
            </span>
          </span>
        }
        value={value}
        min={1}
        max={max}
        onChange={onChange}
      />
      <input
        type="range"
        min={1}
        max={max}
        value={value}
        aria-label={label}
        className={`h-11 w-full cursor-pointer ${input}`}
        onChange={(event) => {
          onChange(Number(event.target.value))
        }}
      />
    </div>
  )
}
