import { useState } from 'react'

interface Options {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

/**
 * Lets the user type freely. A number above the maximum becomes the maximum.
 * Any other invalid text is not reported, and leaving the field restores the
 * last valid number.
 */
export function useNumberDraft({ value, min, max, onChange }: Options) {
  const [draft, setDraft] = useState<string | null>(null)

  const parse = (text: string): number | null => {
    const number = Number(text)
    if (text.trim() === '' || !Number.isInteger(number) || number < min) return null
    return Math.min(number, max)
  }

  return {
    text: draft ?? String(value),
    hasError: draft !== null && parse(draft) === null,
    change: (text: string) => {
      const number = parse(text)
      setDraft(number !== null && Number(text) > max ? String(max) : text)
      if (number !== null) onChange(number)
    },
    finish: () => {
      setDraft(null)
    },
  }
}
