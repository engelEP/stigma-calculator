import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { useId, useState } from 'react'

const ICON_SIZE = 22

interface Props {
  title: string
  description: string
  children: ReactNode
}

/** A card that starts closed. Its title shines until it is opened. */
export function CollapsibleCard({ title, description, children }: Props) {
  const id = useId()
  const [isOpen, setOpen] = useState(false)
  return (
    <section className="rounded-2xl border border-line bg-surface">
      <h2 className="text-lg font-semibold">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl p-4 text-left sm:p-6"
          onClick={() => {
            setOpen(!isOpen)
          }}
        >
          <span className={isOpen ? '' : 'shine'}>{title}</span>
          <ChevronDown
            size={ICON_SIZE}
            className={`shrink-0 text-accent transition-transform duration-200 motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </button>
      </h2>
      {/* The height of a grid row can be animated, unlike an automatic height. */}
      <div
        id={id}
        inert={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="min-h-0 min-w-0 overflow-hidden">
          <div className="space-y-4 px-4 pb-4 sm:px-6 sm:pb-6">
            <p className="text-sm text-muted">{description}</p>
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}
