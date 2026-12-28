import { PERCENT } from '../config/constants.ts'
import type { StatId } from '../domain/stats.ts'
import { STAT_UNITS, StatUnit } from '../domain/stats.ts'

/** Number formats of one language. */
export interface Formatter {
  readonly integer: (value: number) => string
  readonly compact: (value: number) => string
  /** 0.125 is shown as 12.5%. */
  readonly percent: (ratio: number) => string
  /** 0.125 is shown as +12.5%. */
  readonly signedPercent: (ratio: number) => string
  /** Date written as 2026-12-31, whatever the time zone of the reader. */
  readonly date: (isoDate: string) => string
  readonly stat: (stat: StatId, value: number) => string
}

export function createFormatter(locale: string): Formatter {
  const integers = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 })
  const decimals = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const compacts = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 })

  const dates = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' })

  const integer = (value: number) => integers.format(value)
  const percent = (ratio: number) => `${decimals.format(ratio * PERCENT)}%`
  return {
    integer,
    percent,
    signedPercent: (ratio) => withSign(ratio, percent(ratio)),
    compact: (value) => compacts.format(value),
    date: (isoDate) => dates.format(new Date(isoDate)),
    stat: (stat, value) => (STAT_UNITS[stat] === StatUnit.Ratio ? percent(value) : integer(value)),
  }
}

export function withSign(value: number, text: string): string {
  return value > 0 ? `+${text}` : text
}
