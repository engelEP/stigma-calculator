export const SwitchVerdict = {
  Always: 'always',
  Never: 'never',
  AboveShare: 'aboveShare',
  BelowShare: 'belowShare',
} as const

/**
 * When it pays off to replace the current ultimate. `share` is the part of the
 * damage that the current ultimate contributes.
 */
export type BreakEven =
  | { verdict: typeof SwitchVerdict.Always | typeof SwitchVerdict.Never }
  | { verdict: typeof SwitchVerdict.AboveShare | typeof SwitchVerdict.BelowShare; share: number }

export interface Contender {
  readonly power: number
  readonly monsterBonus: number
}

/** Damage while the bonus lasts. `rest` is what the other attacks deal without bonuses. */
export function getTotalDamage(
  { power, monsterBonus }: Contender,
  rest: number,
  gearMonsterBonus: number,
): number {
  return (power + rest) * (1 + gearMonsterBonus + monsterBonus)
}

/** Damage of the other attacks implied by the share of the ultimate. */
export function getRestFromShare(power: number, share: number): number {
  return (power * (1 - share)) / share
}

export function getBreakEven(
  current: Contender,
  candidate: Contender,
  gearMonsterBonus: number,
): BreakEven {
  const gainWithoutRest =
    getTotalDamage(candidate, 0, gearMonsterBonus) - getTotalDamage(current, 0, gearMonsterBonus)
  const gainPerRest = candidate.monsterBonus - current.monsterBonus

  if (gainWithoutRest > 0 && gainPerRest >= 0) return { verdict: SwitchVerdict.Always }
  if (gainWithoutRest <= 0 && gainPerRest <= 0) return { verdict: SwitchVerdict.Never }

  const rest = -gainWithoutRest / gainPerRest
  const share = current.power === 0 ? 0 : current.power / (current.power + rest)
  return {
    verdict: gainPerRest < 0 ? SwitchVerdict.AboveShare : SwitchVerdict.BelowShare,
    share,
  }
}
