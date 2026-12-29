import type { CSSProperties, ReactNode } from 'react'
import { useNearPointer } from './motion'
import type { Anchor } from './motion'

const BAR_COUNT = 72
const POINTER_RADIUS = 140

// ความยาวแต่ละแท่งคำนวณจาก sine เพื่อให้ได้รูปคลื่นเดิมทุกครั้งที่ render
const BARS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const angle = (i / BAR_COUNT) * Math.PI * 2
  const wave = Math.sin(angle * 5) * 0.5 + Math.sin(angle * 9 + 1) * 0.3
  return {
    '--angle': `${(i / BAR_COUNT) * 360}deg`,
    '--length': `${Math.round(21 + wave * 15)}px`,
    '--delay': `${-((i * 7) % 24) / 10}s`,
  } as CSSProperties
})

const ANCHORS: Anchor[] = BARS.map((_, i) => {
  const angle = (i / BAR_COUNT) * Math.PI * 2
  return { x: 0.5 + Math.sin(angle) * 0.34, y: 0.5 - Math.cos(angle) * 0.34 }
})

interface VoiceRingProps {
  /** ใครกำลังพูด ว่างคือยังไม่ได้เริ่มคุย */
  speaker: 'agent' | 'customer' | null
  children: ReactNode
}

/** วงแหวนคลื่นเสียงรอบปุ่มไมค์ เป็น animation อย่างเดียว ไม่ได้อ่านเสียงจริง */
export function VoiceRing({ speaker, children }: VoiceRingProps) {
  const bars = useNearPointer<HTMLDivElement>(ANCHORS, POINTER_RADIUS)
  return (
    <div className={speaker ? `voice-ring active ${speaker}` : 'voice-ring'}>
      <div ref={bars} className="ring-bars" aria-hidden="true">
        {BARS.map((style, i) => (
          <span key={i} className="voice-bar" style={style}>
            <i />
          </span>
        ))}
      </div>
      {children}
    </div>
  )
}
