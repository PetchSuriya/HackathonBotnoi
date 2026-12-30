import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { METRICS } from '../data/dashboard'
import type { Metric, Point } from '../data/dashboard'
import { t } from '../i18n'

const HEIGHT = 300
const MARGIN = { top: 28, right: 28, bottom: 32, left: 44 }
/** จุดน้อยกว่านี้จึงวาดจุดกำกับไว้บนเส้น */
const MAX_DOTS = 14
const TICK_WIDTH = 64
const TOOLTIP_WIDTH = 172
const TOOLTIP_GAP = 14

function getTicks(max: number) {
  const rough = Math.max(max, 4) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? rough
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step)
}

interface AreaChartProps {
  label: string
  points: Point[]
  /** ช่วงก่อนหน้า จุดต่อจุดตรงกับ points ไม่ใส่เมื่อเทียบกันไม่ได้ */
  previous?: Point[]
  metric: Metric
}

export function AreaChart({ label, points, previous, metric }: AreaChartProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const last = points.length - 1
  const plotWidth = Math.max(width - MARGIN.left - MARGIN.right, 1)
  const bottom = HEIGHT - MARGIN.bottom
  const ticks = getTicks(Math.max(...[...points, ...(previous ?? [])].map((point) => point[metric])))
  const max = ticks[ticks.length - 1] || 1
  const x = (i: number) => MARGIN.left + (i / last) * plotWidth
  const y = (value: number) => bottom - (value / max) * (bottom - MARGIN.top)
  const toLine = (series: Point[]) => series.map((point, i) => `${i ? 'L' : 'M'}${x(i)},${y(point[metric])}`).join('')
  const line = toLine(points)
  const peak = points.reduce((best, point, i) => (point[metric] > points[best][metric] ? i : best), 0)

  // เว้นป้ายให้ไม่ชนกัน โดยนับจากจุดล่าสุดถอยกลับไป
  const tickIndexes = points.flatMap((point, i) => (point.tick ? [i] : []))
  const tickEvery = Math.ceil((tickIndexes.length * TICK_WIDTH) / plotWidth)
  const shownTicks = tickIndexes.filter((_, i) => (tickIndexes.length - 1 - i) % tickEvery === 0)
  const activeIndex = active === null ? null : Math.min(active, last)
  const activePoint = activeIndex === null ? null : points[activeIndex]

  // วาง tooltip ข้างเส้นชี้ จะได้ไม่บังจุดที่กำลังดู
  const tooltipLeft = (index: number) =>
    x(index) + TOOLTIP_GAP + TOOLTIP_WIDTH > width
      ? Math.max(0, x(index) - TOOLTIP_GAP - TOOLTIP_WIDTH)
      : x(index) + TOOLTIP_GAP

  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    const position = event.clientX - event.currentTarget.getBoundingClientRect().left - MARGIN.left
    setActive(Math.min(last, Math.max(0, Math.round((position / plotWidth) * last))))
  }

  const handleKey = (event: KeyboardEvent) => {
    const current = activeIndex ?? last
    const target = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[event.key]
    if (target === undefined) return
    event.preventDefault()
    setActive(Math.min(last, Math.max(0, target)))
  }

  return (
    <div
      ref={ref}
      className={`area-chart ${metric}`}
      role="group"
      tabIndex={0}
      aria-label={t`${label} ใช้ปุ่มลูกศรซ้ายขวาเพื่อดูค่าทีละจุด`}
      onPointerMove={handlePointer}
      onPointerDown={handlePointer}
      onPointerLeave={() => setActive(null)}
      onKeyDown={handleKey}
      onFocus={() => setActive((index) => index ?? last)}
      onBlur={() => setActive(null)}
    >
      {width > 0 && (
        <svg width={width} height={HEIGHT} aria-hidden="true">
          {ticks.map((tick) => (
            <g key={tick}>
              <line className="grid-line" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} />
              <text x={MARGIN.left - 10} y={y(tick) + 4} textAnchor="end">
                {tick.toLocaleString()}
              </text>
            </g>
          ))}
          {shownTicks.map((i) => (
            <text key={points[i].label} x={x(i)} y={HEIGHT - 8} textAnchor="middle">
              {points[i].tick}
            </text>
          ))}
          <defs>
            <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--series)" stopOpacity="0.32" />
              <stop offset="1" stopColor="var(--series)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {previous && <path className="line previous" d={toLine(previous)} />}
          <path className="area" d={`${line}L${x(last)},${bottom}L${x(0)},${bottom}Z`} />
          {/* key ใหม่ทำให้เส้นวาดซ้ำเมื่อเปลี่ยนข้อมูล แต่ไม่วาดซ้ำเมื่อย่อขยายจอ */}
          <path key={points.map((point) => point[metric]).join()} className="line current" pathLength="1" d={line} />
          {points.length <= MAX_DOTS && points.map((point, i) => <circle key={point.label} cx={x(i)} cy={y(point[metric])} r="4" />)}
          {/* จุดล่าสุดมีวงแผ่ ให้รู้ว่าปลายเส้นคือตอนนี้ */}
          <circle className="latest" cx={x(last)} cy={y(points[last][metric])} r="4" />
          {points[peak][metric] > 0 && activeIndex === null && (
            <text className="peak" x={x(peak)} y={y(points[peak][metric]) - 12} textAnchor="middle">
              {points[peak][metric].toLocaleString()}
            </text>
          )}
          {activeIndex !== null && activePoint && (
            <>
              <line className="crosshair" x1={x(activeIndex)} x2={x(activeIndex)} y1={MARGIN.top} y2={bottom} />
              <circle cx={x(activeIndex)} cy={y(activePoint[metric])} r="6" />
            </>
          )}
        </svg>
      )}
      {activeIndex !== null && activePoint && (
        <div className="chart-tooltip" role="status" style={{ left: tooltipLeft(activeIndex), width: TOOLTIP_WIDTH }}>
          <p>{activePoint.label}</p>
          {METRICS.map((item) => (
            <p key={item.id} className={item.id}>
              <i /> <strong>{activePoint[item.id].toLocaleString()}</strong> {item.label}
            </p>
          ))}
          {previous?.[activeIndex] && (
            <p className="previous">
              <i /> <strong>{previous[activeIndex][metric].toLocaleString()}</strong> {t('ช่วงก่อน')}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
