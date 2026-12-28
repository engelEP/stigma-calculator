import { useState } from 'react'

interface Options {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

/**
 * Lets the user type freely. Only valid numbers are reported, and leaving the
 * field restores the last valid one.
 */
export function useNumberDraft({ value, min, max, onChange }: Options) {
  const [draft, setDraft] = useState<string | null>(null)

  const isValid = (text: string) => {
    const number = Number(text)
    return text.trim() !== '' && Number.isInteger(number) && number >= min && number <= max
  }

  return {
    text: draft ?? String(value),
    hasError: draft !== null && !isValid(draft),
    change: (text: string) => {
      setDraft(text)
      if (isValid(text)) onChange(Number(text))
    },
    finish: () => {
      setDraft(null)
    },
  }
}
