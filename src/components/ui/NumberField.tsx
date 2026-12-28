import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/useI18n.ts'
import type { FieldLayout } from './Field.tsx'
import { CONTROL_CLASSES, Field } from './Field.tsx'
import { useNumberDraft } from './useNumberDraft.ts'

interface Props {
  label: ReactNode
  value: number
  min: number
  max: number
  unit?: string
  hint?: string | undefined
  layout?: FieldLayout
  onChange: (value: number) => void
}

export function NumberField({ label, value, min, max, unit, hint, layout, onChange }: Props) {
  const { messages, format } = useI18n()
  const draft = useNumberDraft({ value, min, max, onChange })
  const error = draft.hasError
    ? messages.number.outOfRange(format.integer(min), format.integer(max))
    : undefined

  return (
    <Field label={label} hint={hint} error={error} {...(layout && { layout })}>
      {(descriptionId) => (
        <span className="relative block">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className={`${CONTROL_CLASSES} tabular-nums ${unit ? 'pr-9' : ''}`}
            value={draft.text}
            aria-invalid={draft.hasError}
            aria-describedby={descriptionId}
            onChange={(event) => {
              draft.change(event.target.value)
            }}
            onFocus={(event) => {
              event.target.select()
            }}
            onBlur={draft.finish}
          />
          {unit && (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted">
              {unit}
            </span>
          )}
        </span>
      )}
    </Field>
  )
}
