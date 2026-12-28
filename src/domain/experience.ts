import { clamp } from '../lib/math.ts'
import type { GameData } from './stigma.ts'

/**
 * Experience between two levels. Level 0 (not owned) counts as level 1, and the
 * levels above the cap cost nothing, because they come from bonuses.
 */
export function getExperienceBetween(data: GameData, from: number, to: number): number {
  const at = (level: number) => data.experience[clamp(level, 1, data.trainedLevelCap) - 1] ?? 0
  return Math.max(at(to) - at(from), 0)
}
