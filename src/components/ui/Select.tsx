import { CONTROL_CLASSES, Field } from './Field.tsx'

export interface SelectOption {
  value: string
  label: string
}

interface Props {
  label: string
  value: string
  options: readonly SelectOption[]
  hint?: string | undefined
  onChange: (value: string) => void
}

export function Select({ label, value, options, hint, onChange }: Props) {
  return (
    <Field label={label} hint={hint}>
      {(descriptionId) => (
        <select
          className={CONTROL_CLASSES}
          value={value}
          aria-describedby={descriptionId}
          onChange={(event) => {
            onChange(event.target.value)
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
