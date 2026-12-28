import { clamp } from '../../lib/math.ts'

// Steps that are easy to read on an axis.
// eslint-disable-next-line @typescript-eslint/no-magic-numbers -- the list is its own explanation
const NICE_STEPS = [1, 2, 2.5, 5, 10]
const TARGET_TICKS = 4
const BASE = 10
const LEVEL_TICK_EVERY = 10

export interface PlotArea {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

/** Round values from 0 that cover `max`. */
export function getValueTicks(max: number): readonly number[] {
  if (max <= 0) return [0, 1]
  const rough = max / TARGET_TICKS
  const magnitude = BASE ** Math.floor(Math.log10(rough))
  const step = magnitude * (NICE_STEPS.find((nice) => nice * magnitude >= rough) ?? BASE)
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, index) => index * step)
}

/** 1, 10, 20... up to the last level. */
export function getLevelTicks(maxLevel: number): readonly number[] {
  const count = Math.floor(maxLevel / LEVEL_TICK_EVERY)
  return [1, ...Array.from({ length: count }, (_, index) => (index + 1) * LEVEL_TICK_EVERY)]
}

export function createScale(area: PlotArea, maxLevel: number, maxValue: number) {
  const width = area.right - area.left
  return {
    x: (level: number) => area.left + ((level - 1) / (maxLevel - 1)) * width,
    y: (value: number) => area.bottom - (value / maxValue) * (area.bottom - area.top),
    /** Level closest to a horizontal position. */
    levelAt: (x: number) => {
      const level = Math.round(((x - area.left) / width) * (maxLevel - 1)) + 1
      return clamp(level, 1, maxLevel)
    },
  }
}
