import type { ReactNode } from 'react'

const SIZE_CLASSES = { sm: 'size-7', md: 'size-10' } as const
/** Real size of the files, so that the browser can reserve the space. */
const SOURCE_SIZE = 96

interface Props {
  src: string
  size?: keyof typeof SIZE_CLASSES
  children: ReactNode
}

/** A name with its picture, which adds nothing for screen readers. */
export function IconLabel({ src, size = 'sm', children }: Props) {
  return (
    <span className="flex items-center gap-2.5">
      <img
        src={src}
        alt=""
        width={SOURCE_SIZE}
        height={SOURCE_SIZE}
        loading="lazy"
        className={`shrink-0 rounded-full ${SIZE_CLASSES[size]}`}
      />
      <span className="min-w-0">{children}</span>
    </span>
  )
}
