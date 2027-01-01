import type { ButtonHTMLAttributes } from 'react'

const VARIANTS = {
  primary:
    'justify-center gap-2 rounded-lg bg-accent px-4 text-on-accent transition hover:opacity-90',
  /** Looks like a link, for secondary actions. */
  text: 'gap-1.5 text-sm text-accent hover:underline',
} as const

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: keyof typeof VARIANTS
}

/** While disabled it is hidden. On wide screens it keeps its space, so that nothing moves. */
export function Button({ type = 'button', variant = 'primary', ...rest }: Props) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 cursor-pointer items-center font-medium disabled:invisible max-sm:disabled:hidden ${VARIANTS[variant]}`}
      {...rest}
    />
  )
}
