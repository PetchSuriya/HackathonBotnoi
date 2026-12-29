import type { CSSProperties } from 'react'
import { useNearPointer } from './motion'
import type { Anchor } from './motion'

const BAR_COUNT = 64
const POINTER_RADIUS = 300

const BARS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const height = 26 + Math.abs(Math.sin(i * 0.31) * 30 + Math.sin(i * 0.83) * 18)
  return { height: `${Math.round(height)}%`, '--delay': `${-((i * 7) % 24) / 10}s` } as CSSProperties
})

const ANCHORS: Anchor[] = BARS.map((_, i) => ({ x: (i + 0.5) / BAR_COUNT, y: 0.5 }))

/** คลื่นเสียงเต็มความกว้าง ขยับตามเมาส์ */
export function WaveField() {
  const bars = useNearPointer<HTMLDivElement>(ANCHORS, POINTER_RADIUS)
  return (
    <div ref={bars} className="wave-field" aria-hidden="true">
      {BARS.map((style, i) => (
        <span key={i} style={style}>
          <i />
        </span>
      ))}
    </div>
  )
}
