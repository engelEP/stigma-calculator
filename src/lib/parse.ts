/** Small validators for data that comes from outside the code. They throw on failure. */

function fail(path: string, expected: string): never {
  throw new Error(`${path}: expected ${expected}`)
}

export function asRecord(input: unknown, path: string): Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) fail(path, 'an object')
  return Object.fromEntries(Object.entries(input))
}

export function asArray(input: unknown, path: string): readonly unknown[] {
  return Array.isArray(input) ? input : fail(path, 'a list')
}

export function asString(input: unknown, path: string): string {
  return typeof input === 'string' ? input : fail(path, 'a text')
}

export function asNumber(input: unknown, path: string): number {
  return typeof input === 'number' && Number.isFinite(input) ? input : fail(path, 'a number')
}

export function asOneOf<T extends string>(input: unknown, options: readonly T[], path: string): T {
  return options.find((option) => option === input) ?? fail(path, options.join(' | '))
}
