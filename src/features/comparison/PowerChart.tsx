import type { PointerEvent } from 'react'
import { useRef, useState } from 'react'
import { useElementWidth } from '../../components/ui/useElementWidth.ts'
import { findPowerCrossover, getPower } from '../../domain/power.ts'
import type { PowerType, Stigma, StigmaAtLevel } from '../../domain/stigma.ts'
import { useI18n } from '../../i18n/useI18n.ts'
import { createScale, getLevelTicks, getValueTicks } from './chart-scale.ts'
import type { StigmaPair } from './pair.ts'

const INITIAL_WIDTH = 320
const HEIGHT = 240
const MARGIN = { left: 44, right: 12, top: 12, bottom: 26 }
const MARKER_RADIUS = 7
const GUIDE_OPACITY = 0.5
const TICK_GAP = 8
const LEVEL_LABEL_OFFSET = 18

interface Props {
  pair: StigmaPair
  attack: number
  powerType: Exclude<PowerType, typeof PowerType.None>
  onLevelChange: (stigma: Stigma, level: number) => void
}

/** Power by level. Each point can be dragged along its line; the sliders do the same by keyboard. */
export function PowerChart({
  pair: { current, candidate },
  attack,
  powerType,
  onLevelChange,
}: Props) {
  const { messages, format } = useI18n()
  const texts = messages.chart[powerType]
  const containerRef = useRef<HTMLDivElement>(null)
  const width = useElementWidth(containerRef, INITIAL_WIDTH)
  const [dragged, setDragged] = useState<Stigma | null>(null)

  const series = [
    {
      ...current,
      points: getPoints(current, attack),
      stroke: 'stroke-series-1',
      fill: 'fill-series-1',
    },
    {
      ...candidate,
      points: getPoints(candidate, attack),
      stroke: 'stroke-series-2',
      fill: 'fill-series-2',
    },
  ]
  const maxLevel = Math.max(current.stigma.maxLevel, candidate.stigma.maxLevel)
  const ticks = getValueTicks(Math.max(...series.flatMap(({ points }) => points)))
  const area = {
    left: MARGIN.left,
    right: width - MARGIN.right,
    top: MARGIN.top,
    bottom: HEIGHT - MARGIN.bottom,
  }
  const { x, y, levelAt } = createScale(area, maxLevel, ticks.at(-1) ?? 1)

  const currentPower = getPower(current.stigma, current.level, attack)
  const crossover = findPowerCrossover(candidate.stigma, current.stigma, current.level, attack)

  const getPointer = ({ currentTarget, clientX, clientY }: PointerEvent<SVGSVGElement>) => {
    const { left, top } = currentTarget.getBoundingClientRect()
    return { level: levelAt(clientX - left), top: clientY - top }
  }

  /** Takes the line closest to the pointer. */
  function startDrag(event: PointerEvent<SVGSVGElement>) {
    const pointer = getPointer(event)
    const distances = series.map(({ stigma, points }) => {
      const power = points[Math.min(pointer.level, stigma.maxLevel) - 1] ?? 0
      return Math.abs(y(power) - pointer.top)
    })
    const closest = series[distances.indexOf(Math.min(...distances))]
    if (!closest) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragged(closest.stigma)
    onLevelChange(closest.stigma, Math.min(pointer.level, closest.stigma.maxLevel))
  }

  function drag(event: PointerEvent<SVGSVGElement>) {
    if (dragged) onLevelChange(dragged, Math.min(getPointer(event).level, dragged.maxLevel))
  }

  function endDrag() {
    setDragged(null)
  }

  return (
    <figure className="space-y-3">
      <figcaption>
        <span className="block font-medium">{texts.title}</span>
        <span className="block text-sm text-muted">
          {crossover === null
            ? texts.noCrossover(candidate.stigma.name, current.stigma.name, current.level)
            : texts.crossover(candidate.stigma.name, crossover, current.stigma.name, current.level)}
        </span>
      </figcaption>
      <div ref={containerRef}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={texts.description(current.stigma.name, candidate.stigma.name)}
          className="block cursor-ew-resize touch-pan-y text-xs select-none"
          onPointerDown={startDrag}
          onPointerMove={drag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={area.left}
                x2={area.right}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-line"
              />
              <text
                x={area.left - TICK_GAP}
                y={y(tick)}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-muted"
              >
                {format.compact(tick)}
              </text>
            </g>
          ))}
          {getLevelTicks(maxLevel).map((tick) => (
            <text
              key={tick}
              x={x(tick)}
              y={area.bottom + LEVEL_LABEL_OFFSET}
              textAnchor="middle"
              className="fill-muted"
            >
              {tick}
            </text>
          ))}
          <line
            x1={area.left}
            x2={area.right}
            y1={y(currentPower)}
            y2={y(currentPower)}
            strokeDasharray="6 4"
            strokeWidth={1.5}
            className="stroke-muted"
          />
          {series.map(({ stigma, level, points, stroke }) => (
            <line
              key={stigma.id}
              x1={x(level)}
              x2={x(level)}
              y1={y(points[level - 1] ?? 0)}
              y2={area.bottom}
              strokeOpacity={GUIDE_OPACITY}
              strokeWidth={1.5}
              className={stroke}
            />
          ))}
          {series.map(({ stigma, points, stroke }) => (
            <polyline
              key={stigma.id}
              points={points.map((value, index) => `${x(index + 1)},${y(value)}`).join(' ')}
              fill="none"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              className={stroke}
            />
          ))}
          {series.map(({ stigma, level: ownLevel, points, fill }) => (
            <circle
              key={stigma.id}
              cx={x(ownLevel)}
              cy={y(points[ownLevel - 1] ?? 0)}
              r={MARKER_RADIUS}
              strokeWidth={2}
              className={`${fill} stroke-surface`}
            />
          ))}
        </svg>
      </div>
    </figure>
  )
}

function getPoints({ stigma }: StigmaAtLevel, attack: number): readonly number[] {
  return Array.from({ length: stigma.maxLevel }, (_, index) => getPower(stigma, index + 1, attack))
}
