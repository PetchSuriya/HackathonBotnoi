import type { CSSProperties } from 'react'
import { useInView, useNearPointer } from './motion'
import type { Anchor } from './motion'

const BAR_COUNT = 64
const POINTER_RADIUS = 300

const BARS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const height = 20 + Math.abs(Math.sin(i * 0.31) * 23 + Math.sin(i * 0.83) * 14)
  return {
    height: `${Math.round(height)}%`,
    '--index': i,
    '--from-middle': Math.abs(i - (BAR_COUNT - 1) / 2),
    '--tint': `${Math.round((i / (BAR_COUNT - 1)) * 100)}%`,
  } as CSSProperties
})

const ANCHORS: Anchor[] = BARS.map((_, i) => ({ x: (i + 0.5) / BAR_COUNT, y: 0.5 }))

/** คลื่นเสียงเต็มความกว้าง ลุกขึ้นจากตรงกลางตอนเลื่อนมาถึง แล้ววิ่งจากซ้ายไปขวา พักเมื่อพ้นจอ */
export function WaveField() {
  const { ref, inView } = useInView<HTMLDivElement>()
  const bars = useNearPointer<HTMLDivElement>(ANCHORS, POINTER_RADIUS)
  return (
    <div ref={ref} aria-hidden="true">
      <div ref={bars} className={inView ? 'wave-field playing' : 'wave-field'}>
        {BARS.map((style, i) => (
          <span key={i} style={style}>
            <i />
          </span>
        ))}
      </div>
    </div>
  )
}
