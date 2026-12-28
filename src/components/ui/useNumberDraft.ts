import { useState } from 'react'
import { clamp } from '../../lib/math.ts'

interface Options {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

/**
 * Lets the user type freely. A whole number out of range becomes the closest
 * limit. Any other invalid text is not reported, and leaving the field restores the
 * last valid number.
 */
export function useNumberDraft({ value, min, max, onChange }: Options) {
  const [draft, setDraft] = useState<string | null>(null)

  const parse = (text: string): number | null => {
    const number = Number(text)
    if (text.trim() === '' || !Number.isInteger(number)) return null
    return clamp(number, min, max)
  }

  return {
    text: draft ?? String(value),
    hasError: draft !== null && parse(draft) === null,
    change: (text: string) => {
      const number = parse(text)
      setDraft(number !== null && !Object.is(number, Number(text)) ? String(number) : text)
      if (number !== null) onChange(number)
    },
    finish: () => {
      setDraft(null)
    },
  }
}
