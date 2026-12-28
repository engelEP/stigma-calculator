import { useState } from 'react'
import { Callout } from '../../components/ui/Callout.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Select } from '../../components/ui/Select.tsx'
import type { PlayerProfile } from '../../domain/profile.ts'
import { getCareerStigmas, getEquipped, getLevel } from '../../domain/profile.ts'
import { getSwitchCondition } from '../../domain/recommendation.ts'
import type { GameData, Stigma } from '../../domain/stigma.ts'
import { areComparable, PowerType, StigmaKind } from '../../domain/stigma.ts'
import { describeSwitch, getStigmaLabel } from '../../i18n/stigma-texts.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { ComparisonTable } from './ComparisonTable.tsx'
import { DifferenceSummary } from './DifferenceSummary.tsx'
import { LevelControls } from './LevelControls.tsx'
import { PowerChart } from './PowerChart.tsx'
import { useSimulatedPair } from './useSimulatedPair.ts'

interface Props {
  data: GameData
  profile: PlayerProfile
}

/** Compares any two ultimates of the class, at the levels of the player or at any other. */
export function ComparisonCard({ data, profile }: Props) {
  const i18n = useI18n()
  const texts = i18n.messages.comparison
  const [currentId, setCurrentId] = useState<number | null>(null)
  const [candidateId, setCandidateId] = useState<number | null>(null)

  const stigmas = getCareerStigmas(data, profile.career)
  const find = (id: number | null) => stigmas.find((stigma) => stigma.id === id)
  const current = find(currentId) ?? getEquipped(data, profile) ?? stigmas[0]
  if (!current) return null
  const candidate = find(candidateId) ?? getDefaultCandidate(stigmas, current)

  const isOwned = getLevel(profile, candidate) > 0
  const options = stigmas.map((stigma) => ({
    value: String(stigma.id),
    label: getStigmaLabel(stigma, i18n),
  }))

  return (
    <Card title={texts.title} description={texts.description}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={texts.current}
          value={String(current.id)}
          options={options}
          onChange={(id) => {
            setCurrentId(Number(id))
          }}
        />
        <Select
          label={texts.candidate}
          value={String(candidate.id)}
          options={options}
          hint={isOwned ? undefined : texts.notOwned}
          onChange={(id) => {
            setCandidateId(Number(id))
          }}
        />
      </div>
      {current === candidate ? (
        <Callout>{texts.sameUltimate}</Callout>
      ) : (
        <LiveComparison data={data} profile={profile} current={current} candidate={candidate} />
      )}
    </Card>
  )
}

interface LiveComparisonProps extends Props {
  current: Stigma
  candidate: Stigma
}

/** Everything here follows the levels being tried. */
function LiveComparison({ data, profile, current, candidate }: LiveComparisonProps) {
  const i18n = useI18n()
  const { pair, isLinked, isSimulated, setLevel, setLinked, reset } = useSimulatedPair(
    profile,
    current,
    candidate,
  )
  const comparable = areComparable(current, candidate)
  // The share of damage describes the real equipped ultimate, not one being tried.
  const isShareKnown = !isSimulated && current === getEquipped(data, profile)

  return (
    <>
      {!comparable && <Callout tone="warning">{i18n.messages.comparison.notComparable}</Callout>}
      {comparable && current.powerType !== PowerType.None && (
        <PowerChart
          pair={pair}
          attack={profile.attack}
          powerType={current.powerType}
          onLevelChange={setLevel}
        />
      )}
      <LevelControls
        pair={pair}
        isLinked={isLinked}
        isSimulated={isSimulated}
        onLevelChange={setLevel}
        onLinkedChange={setLinked}
        onReset={reset}
      />
      <DifferenceSummary data={data} profile={profile} pair={pair} />
      <ComparisonTable pair={pair} attack={profile.attack} />
      {comparable && current.powerType === PowerType.Damage && isShareKnown && (
        <Callout>
          {describeSwitch(
            getSwitchCondition(profile, pair.current, pair.candidate),
            candidate,
            i18n,
          )}
        </Callout>
      )}
    </>
  )
}

/** The next PvE ultimate or, for the last one, the previous. */
function getDefaultCandidate(stigmas: readonly Stigma[], current: Stigma): Stigma {
  const others = stigmas.filter(({ kind }) => kind === StigmaKind.Pve)
  return (
    others.find(({ slot }) => slot > current.slot) ??
    others.findLast(({ slot }) => slot < current.slot) ??
    current
  )
}
