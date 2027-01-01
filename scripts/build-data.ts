/**
 * Turns the raw extraction into the compact file used by the application.
 * This is the only place that knows the raw names of the game and its exceptions.
 *
 *   pnpm data          write src/data/stigmas.json
 *   pnpm data:check    fail if the committed file is out of date
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { parseGameData } from '../src/data/parse-game-data.ts'
import type { StatId } from '../src/domain/stats.ts'
import { STAT_IDS } from '../src/domain/stats.ts'
import { PowerBasis, PowerType, StigmaKind } from '../src/domain/stigma.ts'
import { asArray, asNumber, asOneOf, asRecord, asString } from '../src/lib/parse.ts'

const SOURCE = new URL('../data/stigmas-by-level.json', import.meta.url)
const TARGET = new URL('../src/data/stigmas.json', import.meta.url)
const CHECK_FLAG = '--check'
/** Removes the noise of the 32-bit numbers used by the game. */
const DECIMALS = 4

const RAW_STATS: Readonly<Record<string, StatId>> = {
  skill_coe: 'damageRatio',
  skill_extra: 'flatDamage',
  recover_xishu: 'healingRatio',
  recover_guding: 'flatHealing',
  catskill_coe1: 'genkiBombRatio',
  catskill_extra1: 'flatGenkiBomb',
  catskill_coe2: 'commandSummonRatio',
  catskill_extra2: 'flatCommandSummon',
  catskill_coe3: 'soulSealRatio',
  catskill_extra3: 'flatSoulSeal',
  mon_jiashen: 'monsterDamageBonus',
  atk_tigao: 'damageBonus',
  mount_dmg_inc: 'warmountDamageBonus',
  zhanqi_zengshang: 'damageToWarmounts',
  uncondition_extra: 'debuffedEnemyDamage',
  against_henshin: 'morphedEnemyDamage',
  pvp_zengshang: 'classDamageBonus',
  pvp_dmg_inc: 'pvpDamageBonus',
  chongnengij_zengshang: 'stigmaSkillDamage',
  atk_xishu: 'attackRatio',
  atk_guding: 'flatAttack',
  mon_gongji: 'monsterAttack',
  baoshang_zengjia: 'critDamage',
  hit: 'accuracy',
  mingzhong_tigao: 'accuracy',
  def_hushi: 'ignoreDefense',
  cure_tigao: 'healingBonus',
  hudun_xishu: 'shieldRatio',
  recover_percent: 'healthRestored',
  def_xishu: 'defenseRatio',
  def_guding: 'flatDefense',
  miss_xishu: 'dodge',
  speed_xishu: 'movementSpeed',
  mon_jianmian: 'monsterDamageReduction',
  mon_jianmianzhi: 'flatMonsterDamageReduction',
  fina_jianshang: 'finalDamageReduction',
  fina_jianshangzhi: 'flatFinalDamageReduction',
  anti_henshin_dmg_dec: 'morphDamageReduction',
  pvp_dmg_dec: 'pvpDamageReduction',
  fanzhen_jianmian: 'reflectReduction',
  dmg_dec_skill: 'enemySkillVulnerability',
  qizhan_jiangdi: 'enemyWarmountVulnerability',
  def_jiangdi: 'enemyDefenseReduction',
  atk_jiangdi: 'enemyAttackReduction',
  kangbao_jiangdi: 'enemyCritResistReduction',
  zhuangtai_dec: 'enemyDebuffResistReduction',
  yuansu_jiangdi: 'enemyElementalResistReduction',
  miss_jiangdi: 'enemyDodgeReduction',
  anti_miss: 'enemyDodgeReduction',
  miss_huifu: 'enemyDodgeRecovery',
  gedang_jiangdi: 'enemyBlockReduction',
  anti_blk: 'enemyBlockReduction',
  gedang_huifu: 'enemyBlockRecovery',
  fanzhen_jiangdi: 'enemyReflectReduction',
  anti_be_cure: 'enemyHealingReduction',
  zhongshang: 'enemyHealingReduction',
  maxhp_kouchu: 'enemyMaxHealthLoss',
  hudun_xueruo: 'enemyShieldLoss',
  speed_jiangdi: 'enemySlow',
  recover_mofa: 'manaRestored',
  max_mofa: 'maxMana',
}

/** The game stores these in points: 29 is 29%, unlike the rest, where it would be 0.29. */
const STATS_IN_POINTS: ReadonlySet<StatId> = new Set<StatId>(['critDamage'])
const POINTS_PER_UNIT = 100

/** The value shown to the player, when present, replaces the internal one. */
const DISPLAYED_DAMAGE = { ratio: 'show_skill_coe', flat: 'show_skill_extra' }
/** Main damage only when there is no other; otherwise it is a partial value. */
const SECONDARY_DAMAGE = { ratio: 'skill_coe1', flat: 'skill_extra1' }
const MAIN_DAMAGE = { ratio: 'skill_coe', flat: 'skill_extra' }
const HEALING_RATIO = 'recover_xishu'
const IGNORED_STATS = new Set([
  ...Object.values(DISPLAYED_DAMAGE),
  ...Object.values(SECONDARY_DAMAGE),
  'buff_coe1',
  // Every ultimate has the same cooldown, so its energy does not help to choose.
  'skill_initial_energy',
  'enter_energy',
  'cost_energy',
])

/** Tier 1 healing is described per orb, and in total from tier 2. */
const PER_ORB_TIER = 1

type RawLevel = Readonly<Record<string, number>>

function parseLevels(input: unknown, path: string, maxLevel: number): RawLevel[] {
  const levels = asRecord(input, path)
  return Array.from({ length: maxLevel }, (_, index) => {
    const level = asRecord(levels[index + 1], `${path}.${index + 1}`)
    return Object.fromEntries(
      Object.entries(level).map(([key, value]) => [key, asNumber(value, `${path}.${key}`)]),
    )
  })
}

function selectMainDamage(levels: readonly RawLevel[]): RawLevel[] {
  const has = (key: string) => levels.some((level) => level[key])
  const source = has(DISPLAYED_DAMAGE.ratio)
    ? DISPLAYED_DAMAGE
    : !has(MAIN_DAMAGE.ratio) && has(SECONDARY_DAMAGE.ratio)
      ? SECONDARY_DAMAGE
      : MAIN_DAMAGE
  return levels.map((level) => ({
    ...level,
    [MAIN_DAMAGE.ratio]: level[source.ratio] ?? 0,
    [MAIN_DAMAGE.flat]: level[source.flat] ?? 0,
  }))
}

function toStats(levels: readonly RawLevel[], path: string): Record<string, number[]> {
  const stats: Record<string, number[]> = {}
  for (const key of new Set(levels.flatMap((level) => Object.keys(level)))) {
    if (IGNORED_STATS.has(key)) continue
    const stat = RAW_STATS[key]
    if (!stat) throw new Error(`${path}: unknown raw stat ${key}. Add it to RAW_STATS.`)
    const divisor = STATS_IN_POINTS.has(stat) ? POINTS_PER_UNIT : 1
    const values = levels.map((level) => Number(((level[key] ?? 0) / divisor).toFixed(DECIMALS)))
    if (values.every((value) => value === 0)) continue
    if (stats[stat]) throw new Error(`${path}: two raw stats map to ${stat}`)
    stats[stat] = values
  }
  return stats
}

function toCareerId(name: string): string {
  return name.toLowerCase().replaceAll(' ', '-')
}

function build(source: unknown) {
  const root = asRecord(source, 'source')
  const tables: string[] = []
  const careers = new Map<string, string>()
  const trainedLevelCap = asNumber(root['trainedLevelCap'], 'trainedLevelCap')
  const experience = asRecord(root['expToReachLevel'], 'expToReachLevel')

  const stigmas = asArray(root['stigmas'], 'stigmas').map((item, index) => {
    const path = `stigmas[${index}]`
    const raw = asRecord(item, path)
    const careerName = asString(raw['career'], `${path}.career`)
    const tier = asNumber(raw['tier'], `${path}.tier`)
    const maxLevel = asNumber(raw['maxLevel'], `${path}.maxLevel`)
    const levels = selectMainDamage(parseLevels(raw['levels'], `${path}.levels`, maxLevel))
    const stats = toStats(levels, path)
    const isHealing = levels.some((level) => level[HEALING_RATIO])

    // A fixed order, so that identical tables are recognized as such.
    const table = JSON.stringify(stats, [...STAT_IDS])
    if (!tables.includes(table)) tables.push(table)
    careers.set(toCareerId(careerName), careerName)

    return {
      id: asNumber(raw['id'], `${path}.id`),
      name: asString(raw['name'], `${path}.name`),
      career: toCareerId(careerName),
      slot: asNumber(raw['slot'], `${path}.slot`),
      tier,
      kind: asOneOf(raw['kind'], Object.values(StigmaKind), `${path}.kind`),
      powerType: isHealing
        ? PowerType.Healing
        : stats['damageRatio']
          ? PowerType.Damage
          : PowerType.None,
      powerBasis: isHealing && tier === PER_ORB_TIER ? PowerBasis.PerOrb : PowerBasis.Total,
      maxLevel,
      table: tables.indexOf(table),
    }
  })

  return {
    patchDate: asString(root['patchDate'], 'patchDate'),
    trainedLevelCap,
    experience: Array.from({ length: trainedLevelCap }, (_, index) =>
      asNumber(experience[index + 1], `expToReachLevel.${index + 1}`),
    ),
    careers: Array.from(careers, ([id, name]) => ({ id, name })),
    tables: tables.map((table): unknown => JSON.parse(table)),
    stigmas,
  }
}

const source: unknown = JSON.parse(readFileSync(SOURCE, 'utf8'))
const data = build(source)
parseGameData(data)
const output = `${JSON.stringify(data)}\n`

if (process.argv.includes(CHECK_FLAG)) {
  if (readFileSync(TARGET, 'utf8') !== output) {
    console.error('src/data/stigmas.json is out of date. Run: pnpm data')
    process.exitCode = 1
  }
} else {
  writeFileSync(TARGET, output)
  console.log(`Wrote ${data.stigmas.length} ultimates and ${data.tables.length} level tables.`)
}
