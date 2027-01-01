import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'

const ICON_SIZE = 22
const CLOSE_KEY = 'Escape'
/** The `lg` breakpoint, from which the sidebar is a normal column. */
const WIDE_SCREEN = '(min-width: 64rem)'

interface Props {
  id: string
  label: string
  closeLabel: string
  isOpen: boolean
  onClose: () => void
  children: ReactNode
}

/** A column on wide screens and a menu that slides in from the left on the rest. */
export function Sidebar({ id, label, closeLabel, isOpen, onClose, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    if (!isOpen) return
    const previous = document.activeElement
    const { overflow } = document.body.style
    const controller = new AbortController()
    const close = () => {
      closeRef.current()
    }
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    window.matchMedia(WIDE_SCREEN).addEventListener('change', close, controller)
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.key === CLOSE_KEY) close()
      },
      controller,
    )
    return () => {
      controller.abort()
      document.body.style.overflow = overflow
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [isOpen])

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-200 motion-reduce:transition-none lg:hidden ${isOpen ? '' : 'pointer-events-none opacity-0'}`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        ref={ref}
        id={id}
        aria-label={label}
        tabIndex={-1}
        className={`outline-none motion-reduce:transition-none max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-40 max-lg:w-[min(24rem,90vw)] max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:bg-canvas max-lg:p-3 max-lg:transition-[translate,visibility] max-lg:duration-200 ${isOpen ? '' : 'max-lg:invisible max-lg:-translate-x-full'}`}
      >
        <div className="mb-1 flex justify-end lg:hidden">
          <button
            type="button"
            aria-label={closeLabel}
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted hover:text-ink"
            onClick={onClose}
          >
            <X size={ICON_SIZE} aria-hidden />
          </button>
        </div>
        {children}
      </aside>
    </>
  )
}
