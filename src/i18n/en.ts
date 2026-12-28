import type { StatId } from '../domain/stats.ts'
import type { PowerType } from '../domain/stigma.ts'

/** Goals of the upgrade plan, each with its explanation. */
interface GoalTexts {
  id: 'power' | 'overall' | 'withoutLoss'
  title: string
  note: string
  help: string
}

/** English texts. They also define what every other language must translate. */
export const en = {
  app: {
    title: 'Stigma Calculator',
    subtitle: 'Find out which Stigma Ultimate to use and which one to level up.',
    language: 'Language',
    dataDate: (date: string) => `Game data from ${date}. Unofficial fan project.`,
    errorTitle: 'Something went wrong',
    errorHint: 'Your saved levels may be damaged. Resetting them usually fixes it.',
    reset: 'Reset and reload',
  },
  help: { about: (subject: string) => `Explanation: ${subject}` },
  number: {
    outOfRange: (min: string, max: string) => `Enter a whole number from ${min} to ${max}.`,
    percentUnit: '%',
  },
  profile: {
    title: 'Your character',
    basics: 'Class and attack',
    career: 'Class',
    attack: 'Attack',
    levels: 'Your ultimates',
    levelsHint:
      'Enter the level shown in the game, including any bonus. For example, enter 46 for 45 +1. Leave it at 0 if you do not have that ultimate.',
    tier: (tier: number) => `Tier ${tier}`,
    pvpName: (name: string) => `${name} (PvP)`,
    equipped: 'Which one are you using now?',
    advanced: 'Improve the estimate (optional)',
    advancedHint:
      'This only matters when one ultimate hits harder and the other gives a bigger bonus. If you are not sure, leave these values as they are.',
    share: 'How much of your damage comes from your ultimate?',
    shareHint:
      'The part of your total damage to a boss that the ultimate itself deals. For example, 3M out of 10M is 30%. The rest comes from your other skills and normal attacks.',
    gearBonus: 'Your permanent damage bonus against monsters',
    gearBonusHint:
      'The bonus from gear, pets, titles and so on, without counting the ultimate. The more you have, the less the bonus of the ultimate adds. Enter 0 if you have none.',
  },
  recommendation: {
    title: 'Which one to use now',
    empty: 'Enter the level of at least one PvE ultimate to see a recommendation.',
    keep: (name: string) => `Keep using ${name}`,
    switchTo: (name: string) => `Switch to ${name}`,
    gain: (gain: string) => `About ${gain} compared with the one you are using.`,
    onlyOne: 'You have no other ultimate that can be compared with it.',
    best: 'It is the best one you have.',
    ranking: 'Your ultimates, best first',
    name: 'Ultimate',
    level: 'Level',
    difference: {
      damage: 'Total damage',
      healing: 'Healing',
      none: 'Bonus',
    } satisfies Record<PowerType, string>,
    strongerHitOnly: (name: string, loss: string) =>
      `${name} hits harder, but you would deal about ${loss} less damage in total, because its bonus for your other attacks is smaller.`,
    equipped: 'In use',
    excluded: (names: string) =>
      `Not included because their effect is measured differently: ${names}.`,
  },
  assumptions: {
    damage:
      'This is an estimate against a single monster while the bonus lasts. It does not take into account critical hits, defense or missed hits.',
    healing: 'Ranked only by healing per use. Bonuses for the group are not taken into account.',
    none: 'These ultimates deal no damage of their own. They are ranked only by their bonus against monsters.',
  } satisfies Record<PowerType, string>,
  upgrade: {
    title: 'What to level up',
    description: (name: string, level: number) =>
      `Find out when each ultimate beats your ${name} Lv.\u00a0${level}.`,
    empty: 'Enter the level of your ultimates to see which one is worth leveling up.',
    none: 'No other ultimate can beat it, not even at its maximum level.',
    useless: (names: string) => `These never beat it, not even at their maximum level: ${names}.`,
    now: (level: number) => `Now Lv.\u00a0${level}`,
    notOwned: 'You do not have it',
    name: 'Ultimate',
    goals: {
      damage: [
        {
          id: 'power',
          title: 'Hits harder?',
          note: 'without its bonus',
          help: 'Whether the ultimate itself deals more damage than yours, or from which level it will.\n\nIt leaves out the damage bonus it gives to your other attacks. So “Yes” does not mean that you deal more damage in total: for that, check “More total damage?”.\n\nExample: yours hits for 10.7M and this one for 13.6M, but yours gives you a bigger bonus.',
        },
        {
          id: 'overall',
          title: 'More total damage?',
          note: 'estimate',
          help: 'Whether switching gives you more damage in total, or from which level it will. Use this one to decide.\n\nIt adds up the hit of the ultimate and the damage of your other attacks, both with its bonus.\n\nIt is an estimate: it depends on the optional values in the form.',
        },
        {
          id: 'withoutLoss',
          title: 'Lose nothing?',
          note: 'hit and bonus',
          help: 'Whether this ultimate matches or beats yours in both its hit and its damage bonus against monsters, or from which level it will.\n\nFrom that level on, switching is better no matter how you play.\n\nExample: if yours gives +76%, this one must also give at least +76%.',
        },
      ],
      healing: [
        {
          id: 'power',
          title: 'Heals more?',
          note: 'without its bonus',
          help: 'Whether this ultimate heals more than yours, or from which level it will.\n\nIt counts only the healing, not the damage bonus.',
        },
        {
          id: 'withoutLoss',
          title: 'Lose nothing?',
          note: 'healing and bonus',
          help: 'Whether this ultimate matches or beats yours in both healing and damage bonus against monsters, or from which level it will.\n\nFrom that level on, you lose nothing by switching.',
        },
      ],
      none: [
        {
          id: 'withoutLoss',
          title: 'Bigger bonus?',
          note: 'against monsters',
          help: 'Whether this ultimate gives a bigger damage bonus against monsters than yours, or from which level it will.\n\nThese ultimates deal no damage of their own, so only the bonus is compared.',
        },
      ],
    } satisfies Record<PowerType, GoalTexts[]>,
    experienceNote:
      'The XP is approximate: it assumes that your current level does not include a + bonus.',
    yes: 'Yes',
    no: 'No',
    never: 'No, never',
    goal: (level: number) => `Yes from Lv.\u00a0${level}`,
    experience: (amount: string) => `~${amount} XP`,
    needsBonus: 'Only with a + bonus',
  },
  comparison: {
    title: 'Compare two ultimates',
    description:
      'Try other levels to see how the differences change. The levels of your character stay the same.',
    current: 'Current ultimate',
    candidate: 'New ultimate',
    notOwned: 'You do not have it yet, so it starts at level 1.',
    sameUltimate: 'Choose two different ultimates to compare them.',
    stat: 'Stat',
    atLevel: (level: number) => `Lv.\u00a0${level}`,
    difference: 'Difference',
    power: {
      damage: 'Damage per use',
      healing: 'Healing per use',
      none: 'Power',
    } satisfies Record<PowerType, string>,
    powerPerEnergy: 'Per energy point',
    notComparable:
      'Their effect is measured differently, so only their bonuses and other stats are compared.',
  },
  switchCondition: {
    always: (name: string) =>
      `${name} is the better choice, no matter how much of your damage comes from your ultimate.`,
    never: (name: string) =>
      `${name} is not worth it, no matter how much of your damage comes from your ultimate.`,
    aboveShare: (name: string, share: string) =>
      `${name} is worth it if your current ultimate deals more than ${share} of your total damage.`,
    belowShare: (name: string, share: string) =>
      `${name} is worth it if your current ultimate deals less than ${share} of your total damage.`,
  },
  simulation: {
    level: 'Lv.',
    linked: 'Use the same level for both',
    reset: 'Back to my levels',
    title: (candidate: string, current: string) => `${candidate} compared with ${current}`,
    power: { damage: 'Damage of the hit', healing: 'Healing' },
    overall: 'Total damage',
    estimate: 'estimate',
    change: (from: string, to: string) => `${from} → ${to}`,
  },
  chart: {
    damage: {
      title: 'Damage of the hit at each level',
      description: (current: string, candidate: string) =>
        `Line chart of the damage per use of ${current} and ${candidate} at each level.`,
      crossover: (name: string, level: number, other: string, otherLevel: number) =>
        `From Lv.\u00a0${level}, ${name} hits harder than ${other} Lv.\u00a0${otherLevel}.`,
      noCrossover: (name: string, other: string, otherLevel: number) =>
        `${name} never hits harder than ${other} Lv.\u00a0${otherLevel}.`,
    },
    healing: {
      title: 'Healing at each level',
      description: (current: string, candidate: string) =>
        `Line chart of the healing per use of ${current} and ${candidate} at each level.`,
      crossover: (name: string, level: number, other: string, otherLevel: number) =>
        `From Lv.\u00a0${level}, ${name} heals more than ${other} Lv.\u00a0${otherLevel}.`,
      noCrossover: (name: string, other: string, otherLevel: number) =>
        `${name} never heals more than ${other} Lv.\u00a0${otherLevel}.`,
    },
  },
  share: {
    button: 'Share my levels',
    copied: 'Link copied.',
    manual: 'Copy this link:',
    linkLabel: 'Link to your levels',
  },
  delta: { better: 'better', worse: 'worse', equal: 'same' },
  stats: {
    damageRatio: 'Damage (% of attack)',
    flatDamage: 'Fixed damage',
    healingRatio: 'Healing (% of attack)',
    flatHealing: 'Fixed healing',
    genkiBombRatio: 'Genki Bomb (% of attack)',
    flatGenkiBomb: 'Genki Bomb (fixed)',
    commandSummonRatio: 'Command Summon (% of attack)',
    flatCommandSummon: 'Command Summon (fixed)',
    soulSealRatio: 'Soul Seal (% of attack)',
    flatSoulSeal: 'Soul Seal (fixed)',
    monsterDamageBonus: 'Damage bonus against monsters (bosses included)',
    damageBonus: 'Damage bonus',
    warmountDamageBonus: 'Damage while mounted',
    damageToWarmounts: 'Damage to Warmounts',
    debuffedEnemyDamage: 'Damage to targets with debuffs',
    morphedEnemyDamage: 'Damage to morphed enemies',
    classDamageBonus: 'Damage to all classes',
    pvpDamageBonus: 'Damage to players',
    stigmaSkillDamage: 'Stigma skill damage to players',
    attackRatio: 'Attack',
    flatAttack: 'Fixed attack',
    monsterAttack: 'Attack against monsters',
    critDamage: 'Critical damage',
    accuracy: 'Accuracy',
    ignoreDefense: 'Defense ignored',
    healingBonus: 'Healing bonus',
    shieldRatio: 'Shield (% of max HP)',
    healthRestored: 'HP restored',
    defenseRatio: 'Defense',
    flatDefense: 'Fixed defense',
    dodge: 'Dodge',
    movementSpeed: 'Movement speed',
    monsterDamageReduction: 'Less damage from monsters',
    flatMonsterDamageReduction: 'Less damage per monster hit',
    finalDamageReduction: 'Final damage reduction',
    flatFinalDamageReduction: 'Fixed final damage reduction',
    morphDamageReduction: 'Morph damage reduction',
    pvpDamageReduction: 'Less damage from players',
    reflectReduction: 'Less reflected damage',
    enemySkillVulnerability: 'Enemy: skill damage taken',
    enemyWarmountVulnerability: 'Enemy: Warmount damage taken',
    enemyDefenseReduction: 'Enemy: less defense',
    enemyAttackReduction: 'Enemy: less attack',
    enemyCritResistReduction: 'Enemy: less critical resistance',
    enemyDebuffResistReduction: 'Enemy: less debuff resistance',
    enemyElementalResistReduction: 'Enemy: less elemental resistance',
    enemyDodgeReduction: 'Enemy: less dodge',
    enemyDodgeRecovery: 'Enemy: dodge recovered per second',
    enemyBlockReduction: 'Enemy: less block',
    enemyBlockRecovery: 'Enemy: block recovered per second',
    enemyReflectReduction: 'Enemy: less reflected damage',
    enemyHealingReduction: 'Enemy: less healing received',
    enemyMaxHealthLoss: 'Enemy: HP removed',
    enemyShieldLoss: 'Enemy: shield removed',
    enemySlow: 'Enemy: movement speed reduced',
    manaRestored: 'MP restored',
    maxMana: 'Max MP',
    initialEnergy: 'Initial energy',
    sharedInitialEnergy: 'Shared initial energy',
    energyCost: 'Energy cost',
  } satisfies Record<StatId, string>,
}

export type Messages = typeof en
