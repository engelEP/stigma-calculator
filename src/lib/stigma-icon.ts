import type { Stigma } from '../domain/stigma.ts'

const ICON_FOLDER = 'stigmas'
const NOT_ALPHANUMERIC = /[^a-z0-9]+/g

/** Several classes share an ultimate, and its icon, under the same name. */
export function getStigmaIconFile({ name }: Stigma): string {
  return `${name.toLowerCase().replace(NOT_ALPHANUMERIC, '-')}.webp`
}

export function getStigmaIconUrl(stigma: Stigma): string {
  return `${import.meta.env.BASE_URL}${ICON_FOLDER}/${getStigmaIconFile(stigma)}`
}
