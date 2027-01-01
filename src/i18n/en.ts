import type { DoubtReason } from '../domain/score.ts'
import type { StatId } from '../domain/stats.ts'
import type { PowerType } from '../domain/stigma.ts'

/** Goals of the upgrade plan, each with its explanation. */
interface GoalTexts {
  id: 'power' | 'total' | 'withoutLoss'
  title: string
  note: string
  help: string
}

/** English texts. They also define what every other language must translate. */
export const en = {
  app: {
    openMenu: 'Open your character',
    closeMenu: 'Close',
    title: 'Stigma Calculator',
    subtitle:
      'Compare your Stigma Ultimates: which one deals more damage and from which level to switch.',
    language: 'Language',
    dataDate: (date: string) => `Game data from ${date}. Unofficial fan project.`,
    errorTitle: 'Something went wrong',
    errorHint: 'Your saved levels may be damaged. Resetting them usually fixes it.',
    reset: 'Reset and reload',
  },
  help: { about: (subject: string) => `Explanation: ${subject}` },
  number: {
    outOfRange: (min: string, max: string) => `Enter a whole number from ${min} to ${max}.`,
  },
  profile: {
    title: 'Your character',
    basics: 'Class and attack',
    career: 'Class',
    attack: 'Attack',
    levels: 'Your ultimates',
    levelsHint:
      'Enter the total level you see in the game: for 45 +1, enter 46. Leave 0 for the ones you do not have.',
    tier: (tier: number) => `Tier ${tier}`,
    pvpName: (name: string) => `${name} (PvP)`,
    equipped: 'Which one are you using now?',
  },
  recommendation: {
    title: 'Which one to use now',
    empty: 'Enter the level of at least one PvE ultimate to see a recommendation.',
    keep: (name: string) => `Keep using ${name}`,
    switchTo: (name: string) => `Switch to ${name}`,
    onlyOne: 'You have no other ultimate that can be compared with it.',
    options: 'Your ultimates compared with the one you are using',
    name: 'Ultimate',
    power: { damage: 'Hit', healing: 'Healing' },
    bonus: 'Bonus vs monsters',
    equipped: 'In use',
    excluded: (names: string) =>
      `Not included because their effect is measured differently: ${names}.`,
  },
  calculation: {
    result: 'Result',
    title: 'How it is calculated',
    step: 'Step',
    hit: '1. Hit',
    hitFormula: (ratio: string, attack: string, flat: string) => `${ratio} × ${attack} + ${flat}`,
    total: '2. Total damage',
    totalFormula: (hit: string, bonus: string) => `${hit} × (1 + ${bonus})`,
    difference: '3. Difference',
    division: (to: string, from: string) => `${to} ÷ ${from} − 1`,
    equipped: 'In use',
    withoutBonus: 'If part of the hit gets no bonus',
    doubtNote:
      'The game does not say whether the whole hit gets the bonus. The result takes it that it does; the last row shows what would happen if the doubtful part does not.',
    doubt: {
      before: (name: string, share: string) =>
        `In ${name}, ${share} of the hit lands before the bonus.`,
      after: (name: string, share: string) =>
        `In ${name}, ${share} of the hit lands when the bonus ends.`,
      companion: (name: string) => `In ${name}, the bonus is for Arama and not for the hit.`,
    } satisfies Record<DoubtReason, (name: string, share: string) => string>,
  },
  notes: {
    damage:
      'Total damage is the hit of the ultimate plus its own bonus. It does not count your other skills or your gear.',
    healing: 'This is the healing of a single use. It does not count the bonuses for the group.',
    none: 'These ultimates deal no damage of their own, so only their bonus against monsters is compared.',
  } satisfies Record<PowerType, string>,
  upgrade: {
    title: 'What to level up',
    description: (name: string, level: number) =>
      `From which level each ultimate beats your ${name} Lv.\u00a0${level}.`,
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
          note: 'hit without bonus',
          help: 'Whether its hit is stronger than yours, or from which level it will be.\n\nIt is the hit alone, without the bonus. To know which one deals more damage in the end, check “More total damage?”.',
        },
        {
          id: 'total',
          title: 'More total damage?',
          note: 'hit plus bonus',
          help: 'Whether it deals more damage than yours, counting its hit and its bonus, or from which level it will. This is the column to decide.\n\nExample: a hit of 10M with a bonus of 80% is 18M.',
        },
        {
          id: 'withoutLoss',
          title: 'Wins in both?',
          note: 'hit and bonus',
          help: 'Whether it matches or beats yours in both things at once, hit and bonus, or from which level it will.\n\nAn ultimate can deal more total damage even with a smaller bonus.',
        },
      ],
      healing: [
        {
          id: 'power',
          title: 'Heals more?',
          note: 'without its bonus',
          help: 'Whether it heals more than yours, or from which level it will.\n\nIt counts only the healing, not the bonus.',
        },
        {
          id: 'withoutLoss',
          title: 'Wins in both?',
          note: 'healing and bonus',
          help: 'Whether it matches or beats yours in both things at once, healing and bonus, or from which level it will.',
        },
      ],
      none: [
        {
          id: 'withoutLoss',
          title: 'Bigger bonus?',
          note: 'against monsters',
          help: 'Whether it gives a bigger damage bonus against monsters than yours, or from which level it will.\n\nThese ultimates deal no damage of their own, so only the bonus is compared.',
        },
      ],
    } satisfies Record<PowerType, GoalTexts[]>,
    experienceNote:
      'The XP is approximate: it does not discount the extra levels (+1, +2…) you may already have.',
    yes: 'Yes',
    no: 'No',
    never: 'No, never',
    goal: (level: number) => `Yes from Lv.\u00a0${level}`,
    experience: (amount: string) => `~${amount} XP`,
    needsBonus: 'Only with + levels',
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
      damage: 'Hit (without bonus)',
      healing: 'Healing',
      none: 'Power',
    } satisfies Record<PowerType, string>,
    notComparable:
      'Their effect is measured differently, so only their bonuses and other stats are compared.',
  },
  result: {
    total: 'Total damage',
    damage: {
      more: (candidate: string, gain: string, current: string) =>
        `With ${candidate} you would deal ${gain} more total damage than with ${current}.`,
      less: (candidate: string, gain: string, current: string) =>
        `With ${candidate} you would deal ${gain} less total damage than with ${current}.`,
    },
    healing: {
      more: (candidate: string, gain: string, current: string) =>
        `With ${candidate} you would heal ${gain} more than with ${current}.`,
      less: (candidate: string, gain: string, current: string) =>
        `With ${candidate} you would heal ${gain} less than with ${current}.`,
    },
    none: {
      more: (candidate: string, _gain: string, current: string) =>
        `${candidate} gives a bigger bonus than ${current}.`,
      less: (candidate: string, _gain: string, current: string) =>
        `${candidate} gives a smaller bonus than ${current}.`,
    },
    same: (candidate: string, current: string) =>
      `${candidate} and ${current} are practically equal.`,
    fromLevel: (name: string, level: number) => `${name} surpasses it from Lv.\u00a0${level}.`,
    never: (name: string) => `${name} does not surpass it, not even at its maximum level.`,
  },
  simulation: {
    level: 'Lv.',
    linked: 'Use the same level for both',
    reset: 'Back to my levels',
    title: (candidate: string, current: string) => `${candidate} compared with ${current}`,
    power: { damage: 'Hit (without bonus)', healing: 'Healing' },
    change: (from: string, to: string) => `${from} → ${to}`,
  },
  chart: {
    damage: {
      title: 'Hit at each level, without bonus',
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
  } satisfies Record<StatId, string>,
}

export type Messages = typeof en
