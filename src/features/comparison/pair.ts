import type { StigmaAtLevel } from '../../domain/stigma.ts'

export interface StigmaPair {
  readonly current: StigmaAtLevel
  readonly candidate: StigmaAtLevel
}
