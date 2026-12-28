import { Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

const ICON_SIZE = 18

const TONES = {
  info: { icon: Info, className: 'bg-accent-soft' },
  warning: { icon: TriangleAlert, className: 'border border-line bg-canvas' },
} as const

interface Props {
  tone?: keyof typeof TONES
  children: ReactNode
}

export function Callout({ tone = 'info', children }: Props) {
  const { icon: Icon, className } = TONES[tone]
  return (
    <p className={`flex gap-2.5 rounded-lg p-3 text-sm ${className}`}>
      <Icon size={ICON_SIZE} className="mt-px shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  )
}
