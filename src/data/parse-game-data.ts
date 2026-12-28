import { isStatId } from '../domain/stats.ts'
import type { Career, GameData, Stigma } from '../domain/stigma.ts'
import { PowerBasis, PowerType, StigmaKind } from '../domain/stigma.ts'
import { asArray, asNumber, asOneOf, asRecord, asString } from '../lib/parse.ts'

/**
 * Validates the generated file. Level tables are stored once and referenced by
 * index, because several classes share the same ultimates.
 */
export function parseGameData(input: unknown): GameData {
  const root = asRecord(input, 'data')
  const tables = asArray(root['tables'], 'tables').map(parseStats)
  const careers = asArray(root['careers'], 'careers').map(parseCareer)
  const careerIds = new Set(careers.map(({ id }) => id))

  const stigmas = asArray(root['stigmas'], 'stigmas').map((item, index): Stigma => {
    const path = `stigmas[${index}]`
    const raw = asRecord(item, path)
    const stats = tables[asNumber(raw['table'], `${path}.table`)]
    const maxLevel = asNumber(raw['maxLevel'], `${path}.maxLevel`)
    const career = asString(raw['career'], `${path}.career`)
    if (!stats) throw new Error(`${path}: unknown table`)
    if (!careerIds.has(career)) throw new Error(`${path}: unknown career ${career}`)
    for (const [stat, values] of Object.entries(stats)) {
      if (values.length !== maxLevel) throw new Error(`${path}.${stat}: expected ${maxLevel} levels`)
    }
    return {
      id: asNumber(raw['id'], `${path}.id`),
      name: asString(raw['name'], `${path}.name`),
      career,
      slot: asNumber(raw['slot'], `${path}.slot`),
      tier: asNumber(raw['tier'], `${path}.tier`),
      kind: asOneOf(raw['kind'], Object.values(StigmaKind), `${path}.kind`),
      powerType: asOneOf(raw['powerType'], Object.values(PowerType), `${path}.powerType`),
      powerBasis: asOneOf(raw['powerBasis'], Object.values(PowerBasis), `${path}.powerBasis`),
      maxLevel,
      stats,
    }
  })

  const trainedLevelCap = asNumber(root['trainedLevelCap'], 'trainedLevelCap')
  const experience = asNumbers(root['experience'], 'experience')
  if (experience.length !== trainedLevelCap) throw new Error('experience: missing levels')

  return {
    patchDate: asString(root['patchDate'], 'patchDate'),
    trainedLevelCap,
    experience,
    careers,
    stigmas,
  }
}

function asNumbers(input: unknown, path: string): readonly number[] {
  return asArray(input, path).map((value, index) => asNumber(value, `${path}[${index}]`))
}

function parseStats(input: unknown, index: number): Stigma['stats'] {
  const path = `tables[${index}]`
  return Object.fromEntries(
    Object.entries(asRecord(input, path)).map(([stat, values]) => {
      if (!isStatId(stat)) throw new Error(`${path}: unknown stat ${stat}`)
      return [stat, asNumbers(values, `${path}.${stat}`)]
    }),
  )
}

function parseCareer(input: unknown, index: number): Career {
  const path = `careers[${index}]`
  const raw = asRecord(input, path)
  return { id: asString(raw['id'], `${path}.id`), name: asString(raw['name'], `${path}.name`) }
}
