/** What the estimate of the total damage takes for granted about the player. */
export interface Assumptions {
  /** Bonus against monsters from gear and other sources. */
  readonly gearMonsterBonus: number
  /** Part of the total damage that comes from the equipped ultimate. */
  readonly ultimateShare: number
}

export const ASSUMPTIONS: Assumptions = { gearMonsterBonus: 0.5, ultimateShare: 0.3 }
