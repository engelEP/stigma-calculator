import { useState } from 'react'
import { clamp } from '../../lib/math.ts'

interface Options {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

interface Draft {
  text: string
  /** The text was raised to the minimum, so more digits do not belong to a new number. */
  isRaised: boolean
}

/**
 * Lets the user type freely. A whole number out of range becomes the closest
 * limit. Any other invalid text is not reported, and leaving the field restores
 * the last valid number.
 */
export function useNumberDraft({ value, min, max, onChange }: Options) {
  const [draft, setDraft] = useState<Draft | null>(null)

  const parse = (text: string): number | null => {
    const number = Number(text)
    return text.trim() === '' || !Number.isInteger(number) ? null : number
  }

  return {
    text: draft?.text ?? String(value),
    hasError: draft !== null && parse(draft.text) === null,
    change: (text: string) => {
      // Typing -50 goes through -5, which is already the minimum. The 0 must not make it 10.
      if (draft?.isRaised && text.length > draft.text.length) return
      const typed = parse(text)
      if (typed === null) {
        setDraft({ text, isRaised: false })
        return
      }
      const number = clamp(typed, min, max)
      setDraft({
        text: Object.is(number, typed) ? text : String(number),
        isRaised: number > typed,
      })
      onChange(number)
    },
    finish: () => {
      setDraft(null)
    },
  }
}
