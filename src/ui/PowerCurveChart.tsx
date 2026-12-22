import {
  KeyboardEvent,
  PointerEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { DURATIONS, PowerCurve } from '../engine/powerCurve'
import { formatDuration, useT } from '../i18n'

const HEIGHT = 300
const MARGIN = { top: 16, right: 20, bottom: 32, left: 62 }
const LABELLED = new Set([5, 60, 300, 1200, 3600])

const niceStep = (max: number) =>
  [50, 100, 200, 250, 500].find((step) => max / step <= 5) ?? 1000

export const PowerCurveChart = ({
  curve,
  weight,
}: {
  curve: PowerCurve
  weight: number
}) => {
  const { t, number, date } = useT()
  const container = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(600)
  const [active, setActive] = useState<number>()

  useLayoutEffect(() => {
    const element = container.current!
    const observer = new ResizeObserver(() => setWidth(element.clientWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const efforts = DURATIONS.flatMap((seconds) => {
    const effort = curve[seconds]
    return effort ? [{ seconds, ...effort }] : []
  })
  const step = niceStep(efforts[0].watts)
  const top = Math.ceil(efforts[0].watts / step) * step
  const right = width - MARGIN.right
  const bottom = HEIGHT - MARGIN.bottom
  const [first, last] = [DURATIONS[0], efforts[efforts.length - 1].seconds]
  const x = (seconds: number) =>
    MARGIN.left +
    (Math.log(seconds / first) / Math.log(last / first)) * (right - MARGIN.left)
  const y = (watts: number) => bottom - (watts / top) * (bottom - MARGIN.top)
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step)

  const pickNearest = (event: PointerEvent<SVGSVGElement>) => {
    const pointer =
      event.clientX - event.currentTarget.getBoundingClientRect().left
    const distances = efforts.map((e) => Math.abs(x(e.seconds) - pointer))
    setActive(distances.indexOf(Math.min(...distances)))
  }
  const move = (event: KeyboardEvent) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!direction) return
    event.preventDefault()
    setActive((current) =>
      Math.min(efforts.length - 1, Math.max(0, (current ?? 0) + direction))
    )
  }
  const shown = active === undefined ? undefined : efforts[active]

  return (
    <div className="chart" ref={container}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={t.curveLabel}
        tabIndex={0}
        onPointerMove={pickNearest}
        onPointerDown={pickNearest}
        onPointerLeave={() => setActive(undefined)}
        onFocus={() => setActive((current) => current ?? 0)}
        onBlur={() => setActive(undefined)}
        onKeyDown={move}
      >
        {ticks.map((watts) => (
          <g key={watts}>
            <line
              className="grid"
              x1={MARGIN.left}
              x2={right}
              y1={y(watts)}
              y2={y(watts)}
            />
            <text x={MARGIN.left - 8} y={y(watts) + 4} textAnchor="end">
              {watts === top ? `${number(watts)} W` : number(watts)}
            </text>
          </g>
        ))}
        {efforts
          .filter((e) => LABELLED.has(e.seconds))
          .map(({ seconds }) => (
            <text
              key={seconds}
              x={x(seconds)}
              y={HEIGHT - 8}
              textAnchor="middle"
            >
              {formatDuration(seconds)}
            </text>
          ))}
        {shown && (
          <line
            className="crosshair"
            x1={x(shown.seconds)}
            x2={x(shown.seconds)}
            y1={MARGIN.top}
            y2={bottom}
          />
        )}
        <polyline
          className="curve"
          points={efforts.map((e) => `${x(e.seconds)},${y(e.watts)}`).join(' ')}
        />
        {efforts.map((e) => (
          <circle
            key={e.seconds}
            className="dot"
            cx={x(e.seconds)}
            cy={y(e.watts)}
            r={e === shown ? 7 : 5}
          />
        ))}
      </svg>
      {shown && (
        <div
          className="tooltip"
          role="status"
          style={{
            left: Math.min(Math.max(x(shown.seconds), 85), width - 85),
            top: Math.max(0, y(shown.watts) - 92),
          }}
        >
          <strong>{number(shown.watts)} W</strong>
          <span>
            {formatDuration(shown.seconds)}, {number(shown.watts / weight, 1)}{' '}
            W/kg
          </span>
          <span>{date(shown.date)}</span>
        </div>
      )}
    </div>
  )
}
