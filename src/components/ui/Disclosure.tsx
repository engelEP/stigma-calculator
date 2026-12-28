import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

const ICON_SIZE = 18

interface Props {
  title: string
  hint: string
  children: ReactNode
}

/** Optional fields inside a border, hidden until they are asked for. */
export function Disclosure({ title, hint, children }: Props) {
  return (
    <details className="group rounded-xl border border-line px-3.5">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-sm font-semibold text-accent">
        {title}
        <ChevronDown
          size={ICON_SIZE}
          className="shrink-0 transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <p className="mb-4 text-sm text-muted">{hint}</p>
      <div className="space-y-4 pb-3.5">{children}</div>
    </details>
  )
}
