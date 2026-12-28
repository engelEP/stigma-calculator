import type { ReactNode } from 'react'

interface Props {
  title: string
  children: ReactNode
}

/** Related fields inside a border with their title. */
export function FieldSection({ title, children }: Props) {
  return (
    <fieldset className="min-w-0 rounded-xl border border-line px-3.5 pt-1 pb-3.5">
      <legend className="-ml-1 px-1.5 text-sm font-semibold text-accent">{title}</legend>
      <div className="space-y-3">{children}</div>
    </fieldset>
  )
}
