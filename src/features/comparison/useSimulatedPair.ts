import { useState } from 'react'
import type { PlayerProfile } from '../../domain/profile.ts'
import { getLevel } from '../../domain/profile.ts'
import type { Stigma } from '../../domain/stigma.ts'
import type { StigmaPair } from './pair.ts'

interface Simulation {
  /** The profile it started from: any change in the form discards the simulation. */
  readonly profile: PlayerProfile
  readonly levels: Readonly<Record<string, number>>
  readonly isLinked: boolean
}

/** Two ultimates at the levels of the player, until the player tries other levels. */
export function useSimulatedPair(profile: PlayerProfile, current: Stigma, candidate: Stigma) {
  const initial: Simulation = { profile, levels: {}, isLinked: false }
  const [stored, setStored] = useState(initial)
  const simulation = stored.profile === profile ? stored : initial

  const ownLevel = (stigma: Stigma) => Math.max(getLevel(profile, stigma), 1)
  const withLevel = (stigma: Stigma) => ({
    stigma,
    level: simulation.levels[stigma.id] ?? ownLevel(stigma),
  })
  const pair: StigmaPair = { current: withLevel(current), candidate: withLevel(candidate) }

  function setLevels(stigmas: readonly Stigma[], level: number, isLinked: boolean) {
    const changes = stigmas.map(({ id, maxLevel }) => [id, Math.min(level, maxLevel)] as const)
    setStored({
      profile,
      isLinked,
      levels: { ...simulation.levels, ...Object.fromEntries(changes) },
    })
  }

  return {
    pair,
    isLinked: simulation.isLinked,
    isSimulated:
      simulation.isLinked ||
      [pair.current, pair.candidate].some(({ stigma, level }) => level !== ownLevel(stigma)),
    setLevel: (stigma: Stigma, level: number) => {
      const { isLinked } = simulation
      setLevels(isLinked ? [current, candidate] : [stigma], level, isLinked)
    },
    setLinked: (isLinked: boolean) => {
      setLevels(isLinked ? [current, candidate] : [], pair.candidate.level, isLinked)
    },
    reset: () => {
      setStored(initial)
    },
  }
}
