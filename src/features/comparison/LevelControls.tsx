import { RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/Button.tsx'
import { Checkbox } from '../../components/ui/Checkbox.tsx'
import { LevelSlider } from '../../components/ui/LevelSlider.tsx'
import type { Stigma, StigmaAtLevel } from '../../domain/stigma.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import type { StigmaPair } from './pair.ts'

const ICON_SIZE = 16

interface Props {
  pair: StigmaPair
  isLinked: boolean
  isSimulated: boolean
  onLevelChange: (stigma: Stigma, level: number) => void
  onLinkedChange: (isLinked: boolean) => void
  onReset: () => void
}

/** Tries other levels without touching the ones of the player. */
export function LevelControls({
  pair,
  isLinked,
  isSimulated,
  onLevelChange,
  onLinkedChange,
  onReset,
}: Props) {
  const texts = useI18n().messages.simulation
  const propsOf = ({ stigma, level }: StigmaAtLevel) => ({
    label: stigma.name,
    value: level,
    unit: texts.level,
    max: stigma.maxLevel,
    onChange: (value: number) => {
      onLevelChange(stigma, value)
    },
  })
  return (
    <div>
      <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        <LevelSlider tone="first" {...propsOf(pair.current)} />
        <LevelSlider tone="second" {...propsOf(pair.candidate)} />
      </div>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
        <Checkbox label={texts.linked} checked={isLinked} onChange={onLinkedChange} />
        <Button variant="text" disabled={!isSimulated} onClick={onReset}>
          <RotateCcw size={ICON_SIZE} aria-hidden />
          {texts.reset}
        </Button>
      </div>
    </div>
  )
}
