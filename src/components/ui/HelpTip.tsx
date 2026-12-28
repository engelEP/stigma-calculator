import { CircleQuestionMark } from 'lucide-react'
import { useId } from 'react'
import { useI18n } from '../../i18n/useI18n.ts'
import { TooltipSide, useTooltip } from './useTooltip.ts'

const ICON_SIZE = 16

const ARROW_CLASSES = {
  [TooltipSide.Above]: '-bottom-1',
  [TooltipSide.Below]: '-top-1',
} as const

interface Props {
  /** What is explained. */
  subject: string
  text: string
}

/** Question mark that shows an explanation. */
export function HelpTip({ subject, text }: Props) {
  const { messages } = useI18n()
  const id = useId()
  const { placement, anchorRef, triggerProps } = useTooltip<HTMLSpanElement>()
  return (
    <>
      <button
        type="button"
        aria-label={messages.help.about(subject)}
        aria-describedby={placement ? id : undefined}
        className="-m-2.5 inline-flex shrink-0 cursor-help rounded-full p-2.5 align-middle text-muted hover:text-accent"
        {...triggerProps}
      >
        <span ref={anchorRef}>
          <CircleQuestionMark size={ICON_SIZE} aria-hidden />
        </span>
      </button>
      {placement && (
        <span
          id={id}
          role="tooltip"
          style={placement.style}
          className="pointer-events-none fixed z-10 rounded-lg bg-ink p-3 text-left text-sm font-normal whitespace-pre-line text-canvas shadow-lg"
        >
          <span
            aria-hidden
            style={{ left: placement.arrowLeft }}
            className={`absolute size-3 -translate-x-1/2 rotate-45 bg-ink ${ARROW_CLASSES[placement.side]}`}
          />
          {text}
        </span>
      )}
    </>
  )
}
