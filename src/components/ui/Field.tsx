import type { ReactNode } from 'react'
import { useId } from 'react'

export const CONTROL_CLASSES =
  'min-h-11 w-full rounded-lg border border-line bg-canvas px-3 text-base'

const LAYOUTS = {
  /** Label above the control. */
  stacked: { label: 'block', text: 'mb-1.5 block text-sm font-medium', control: 'block' },
  /** Label on the left and a narrow control on the right. */
  inline: {
    label: 'flex items-center justify-between gap-3',
    text: 'min-w-0 text-sm font-medium',
    control: 'block w-16 shrink-0',
  },
} as const

export type FieldLayout = keyof typeof LAYOUTS

interface Props {
  label: ReactNode
  hint?: string | undefined
  error?: string | undefined
  layout?: FieldLayout
  /** Receives the id of the hint or error, for `aria-describedby`. */
  children: (descriptionId: string | undefined) => ReactNode
}

/** Label, help and error shared by every form control. */
export function Field({ label, hint, error, layout = 'stacked', children }: Props) {
  const id = useId()
  const description = error ?? hint
  const classes = LAYOUTS[layout]
  return (
    <div>
      <label className={classes.label}>
        <span className={classes.text}>{label}</span>
        <span className={classes.control}>{children(description ? id : undefined)}</span>
      </label>
      {description && (
        <p
          id={id}
          role={error ? 'alert' : undefined}
          className={`mt-1 text-sm ${error ? 'text-bad' : 'text-muted'}`}
        >
          {description}
        </p>
      )}
    </div>
  )
}
