import type { ReactNode } from 'react'

interface Props {
  title: string
  description?: string
  children: ReactNode
}

export function Card({ title, description, children }: Props) {
  return (
    <section className="space-y-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <header>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </header>
      {children}
    </section>
  )
}
