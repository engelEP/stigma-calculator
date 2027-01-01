import { findOvertakeLevel, getGain } from '../domain/score.ts'
import type { Stigma, StigmaAtLevel } from '../domain/stigma.ts'
import { StigmaKind } from '../domain/stigma.ts'
import type { I18n } from './useI18n.ts'

type Texts = Pick<I18n, 'messages' | 'format'>

/** Under it, the difference would be shown as 0%. */
const SMALLEST_GAIN = 0.0005

export function getStigmaLabel({ name, kind }: Stigma, { messages }: Texts): string {
  return kind === StigmaKind.Pvp ? messages.profile.pvpName(name) : name
}

/** How much better or worse `candidate` is, and when the one that loses would win. */
export function describeResult(
  current: StigmaAtLevel,
  candidate: StigmaAtLevel,
  attack: number,
  { messages, format }: Texts,
): string {
  const texts = messages.result
  const gain = getGain(current, candidate, attack)
  const names = [candidate.stigma.name, current.stigma.name] as const
  if (Math.abs(gain) < SMALLEST_GAIN) return texts.same(...names)

  const { more, less } = texts[current.stigma.powerType]
  const result = (gain > 0 ? more : less)(names[0], format.percent(Math.abs(gain)), names[1])
  const [behind, ahead] = gain > 0 ? [current, candidate] : [candidate, current]
  const level = findOvertakeLevel(behind, ahead, attack)
  const { name } = behind.stigma
  return `${result} ${level === null ? texts.never(name) : texts.fromLevel(name, level)}`
}
