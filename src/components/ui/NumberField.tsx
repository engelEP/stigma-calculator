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
  layout?: FieldLayout
  onChange: (value: number) => void
}

export function NumberField({ label, value, min, max, layout, onChange }: Props) {
  const { messages, format } = useI18n()
  const draft = useNumberDraft({ value, min, max, onChange })
  const error = draft.hasError
    ? messages.number.outOfRange(format.integer(min), format.integer(max))
    : undefined

  return (
    <Field label={label} error={error} {...(layout && { layout })}>
      {(descriptionId) => (
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className={`${CONTROL_CLASSES} tabular-nums`}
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
      )}
    </Field>
  )
}
