import { useId } from 'react'

export interface Segment {
  value: string
  label: string
  /** Read aloud instead of the label when it is an abbreviation. */
  fullName: string
}

interface Props {
  label: string
  value: string
  segments: readonly Segment[]
  onChange: (value: string) => void
}

/** A few exclusive options in a row. Native radio buttons provide the keyboard support. */
export function SegmentedControl({ label, value, segments, onChange }: Props) {
  const name = useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-full border border-line bg-surface p-1"
    >
      {segments.map((segment) => (
        <label
          key={segment.value}
          title={segment.fullName}
          className="flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-full px-2 text-sm font-semibold text-muted transition-colors not-has-checked:hover:text-ink has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent sm:min-w-11 sm:px-3"
        >
          <input
            type="radio"
            name={name}
            value={segment.value}
            checked={segment.value === value}
            aria-label={segment.fullName}
            className="sr-only"
            onChange={() => {
              onChange(segment.value)
            }}
          />
          {segment.label}
        </label>
      ))}
    </div>
  )
}
