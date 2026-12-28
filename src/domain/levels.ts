/** Lowest level in the range that meets the condition. */
export function findFirstLevel(
  from: number,
  to: number,
  isEnough: (level: number) => boolean,
): number | null {
  for (let level = from; level <= to; level += 1) {
    if (isEnough(level)) return level
  }
  return null
}
