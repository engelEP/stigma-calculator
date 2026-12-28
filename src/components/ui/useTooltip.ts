import type { CSSProperties, PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { clamp } from '../../lib/math.ts'

const WIDTH = 288
const GAP = 10
/** Height that fits the longest explanation. */
const ROOM = 300
const ARROW_INSET = 16
const HALF = 0.5
const MOUSE = 'mouse'
const CLOSE_KEY = 'Escape'

export const TooltipSide = { Above: 'above', Below: 'below' } as const
type TooltipSide = (typeof TooltipSide)[keyof typeof TooltipSide]

interface Placement {
  side: TooltipSide
  style: CSSProperties
  /** Center of the arrow, from the left edge of the tooltip. */
  arrowLeft: number
}

/** Above by default, so that it does not cover the values under a header. */
function getPlacement(trigger: DOMRect): Placement {
  const { clientWidth, clientHeight } = document.documentElement
  const width = Math.min(WIDTH, clientWidth - GAP - GAP)
  const center = trigger.left + trigger.width * HALF
  const left = clamp(center - width * HALF, GAP, clientWidth - width - GAP)
  const isAbove = trigger.top >= ROOM || trigger.top > clientHeight - trigger.bottom
  return {
    side: isAbove ? TooltipSide.Above : TooltipSide.Below,
    style: {
      width,
      left,
      ...(isAbove ? { bottom: clientHeight - trigger.top + GAP } : { top: trigger.bottom + GAP }),
    },
    arrowLeft: clamp(center - left, ARROW_INSET, width - ARROW_INSET),
  }
}

/**
 * Opens with the mouse, the keyboard or a tap. The position is relative to the
 * window, so that a table with horizontal scroll does not cut the text.
 */
export function useTooltip<Anchor extends HTMLElement>() {
  const triggerRef = useRef<HTMLButtonElement>(null)
  /** What the tooltip points at. */
  const anchorRef = useRef<Anchor>(null)
  const [placement, setPlacement] = useState<Placement | null>(null)
  const isOpen = placement !== null

  function open() {
    if (anchorRef.current) setPlacement(getPlacement(anchorRef.current.getBoundingClientRect()))
  }

  function close() {
    setPlacement(null)
  }

  useEffect(() => {
    if (!isOpen) return
    const controller = new AbortController()
    const options = { capture: true, signal: controller.signal }
    const closeOutside = (event: Event) => {
      if (!(event.target instanceof Node && triggerRef.current?.contains(event.target))) close()
    }
    window.addEventListener('scroll', close, options)
    window.addEventListener('resize', close, options)
    window.addEventListener('pointerdown', closeOutside, options)
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.key === CLOSE_KEY) close()
      },
      options,
    )
    return () => {
      controller.abort()
    }
  }, [isOpen])

  return {
    placement,
    anchorRef,
    triggerProps: {
      ref: triggerRef,
      onClick: open,
      onFocus: open,
      onBlur: close,
      // A tap also sends these two, and would close what it has just opened.
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType === MOUSE) open()
      },
      onPointerLeave: (event: PointerEvent) => {
        if (event.pointerType === MOUSE) close()
      },
    },
  }
}
