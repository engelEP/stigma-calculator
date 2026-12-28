export const StatUnit = { Ratio: 'ratio', Flat: 'flat' } as const
export type StatUnit = (typeof StatUnit)[keyof typeof StatUnit]

/** Every stat an ultimate can have, in the order in which it is shown. */
export const STAT_UNITS = {
  damageRatio: StatUnit.Ratio,
  flatDamage: StatUnit.Flat,
  healingRatio: StatUnit.Ratio,
  flatHealing: StatUnit.Flat,
  genkiBombRatio: StatUnit.Ratio,
  flatGenkiBomb: StatUnit.Flat,
  commandSummonRatio: StatUnit.Ratio,
  flatCommandSummon: StatUnit.Flat,
  soulSealRatio: StatUnit.Ratio,
  flatSoulSeal: StatUnit.Flat,
  monsterDamageBonus: StatUnit.Ratio,
  damageBonus: StatUnit.Ratio,
  warmountDamageBonus: StatUnit.Ratio,
  damageToWarmounts: StatUnit.Ratio,
  debuffedEnemyDamage: StatUnit.Ratio,
  morphedEnemyDamage: StatUnit.Ratio,
  classDamageBonus: StatUnit.Ratio,
  pvpDamageBonus: StatUnit.Ratio,
  stigmaSkillDamage: StatUnit.Ratio,
  attackRatio: StatUnit.Ratio,
  flatAttack: StatUnit.Flat,
  monsterAttack: StatUnit.Flat,
  critDamage: StatUnit.Ratio,
  accuracy: StatUnit.Ratio,
  ignoreDefense: StatUnit.Ratio,
  healingBonus: StatUnit.Ratio,
  shieldRatio: StatUnit.Ratio,
  healthRestored: StatUnit.Ratio,
  defenseRatio: StatUnit.Ratio,
  flatDefense: StatUnit.Flat,
  dodge: StatUnit.Ratio,
  movementSpeed: StatUnit.Ratio,
  monsterDamageReduction: StatUnit.Ratio,
  flatMonsterDamageReduction: StatUnit.Flat,
  finalDamageReduction: StatUnit.Ratio,
  flatFinalDamageReduction: StatUnit.Flat,
  morphDamageReduction: StatUnit.Ratio,
  pvpDamageReduction: StatUnit.Ratio,
  reflectReduction: StatUnit.Ratio,
  enemySkillVulnerability: StatUnit.Ratio,
  enemyWarmountVulnerability: StatUnit.Ratio,
  enemyDefenseReduction: StatUnit.Ratio,
  enemyAttackReduction: StatUnit.Ratio,
  enemyCritResistReduction: StatUnit.Ratio,
  enemyDebuffResistReduction: StatUnit.Ratio,
  enemyElementalResistReduction: StatUnit.Flat,
  enemyDodgeReduction: StatUnit.Ratio,
  enemyDodgeRecovery: StatUnit.Ratio,
  enemyBlockReduction: StatUnit.Ratio,
  enemyBlockRecovery: StatUnit.Ratio,
  enemyReflectReduction: StatUnit.Ratio,
  enemyHealingReduction: StatUnit.Ratio,
  enemyMaxHealthLoss: StatUnit.Ratio,
  enemyShieldLoss: StatUnit.Ratio,
  enemySlow: StatUnit.Ratio,
  manaRestored: StatUnit.Flat,
  maxMana: StatUnit.Flat,
  initialEnergy: StatUnit.Flat,
  sharedInitialEnergy: StatUnit.Flat,
  energyCost: StatUnit.Flat,
} as const satisfies Record<string, StatUnit>

export type StatId = keyof typeof STAT_UNITS

export function isStatId(value: string): value is StatId {
  return Object.hasOwn(STAT_UNITS, value)
}

export const STAT_IDS: readonly StatId[] = Object.keys(STAT_UNITS).filter(isStatId)

/** For these, a smaller number is good for the player. */
export const LOWER_IS_BETTER: ReadonlySet<StatId> = new Set<StatId>([
  'energyCost',
  'enemyDodgeRecovery',
  'enemyBlockRecovery',
])
