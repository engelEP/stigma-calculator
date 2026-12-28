import type { BreakEven } from '../domain/break-even.ts'
import { SwitchVerdict } from '../domain/break-even.ts'
import type { Stigma } from '../domain/stigma.ts'
import { StigmaKind } from '../domain/stigma.ts'
import type { I18n } from './useI18n.ts'

type Texts = Pick<I18n, 'messages' | 'format'>

export function getStigmaLabel({ name, kind }: Stigma, { messages }: Texts): string {
  return kind === StigmaKind.Pvp ? messages.profile.pvpName(name) : name
}

/** Says when it pays off to switch to `candidate`. */
export function describeSwitch(
  result: BreakEven,
  candidate: Stigma,
  { messages, format }: Texts,
): string {
  const texts = messages.switchCondition
  switch (result.verdict) {
    case SwitchVerdict.Always:
      return texts.always(candidate.name)
    case SwitchVerdict.Never:
      return texts.never(candidate.name)
    case SwitchVerdict.AboveShare:
      return texts.aboveShare(candidate.name, format.percent(result.share))
    case SwitchVerdict.BelowShare:
      return texts.belowShare(candidate.name, format.percent(result.share))
  }
}
