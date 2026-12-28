import type { CSSProperties, ReactNode } from 'react'

const BAR_COUNT = 72

// ความยาวแต่ละแท่งคำนวณจาก sine เพื่อให้ได้รูปคลื่นเดิมทุกครั้งที่ render
const BARS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const angle = (i / BAR_COUNT) * Math.PI * 2
  const wave = Math.sin(angle * 5) * 0.5 + Math.sin(angle * 9 + 1) * 0.3
  return {
    '--angle': `${(i / BAR_COUNT) * 360}deg`,
    '--length': `${Math.round(26 + wave * 18)}px`,
    '--delay': `${-((i * 7) % 24) / 10}s`,
  } as CSSProperties
})

interface VoiceRingProps {
  active: boolean
  children: ReactNode
}

/** วงแหวนคลื่นเสียงรอบปุ่มไมค์ เป็น animation อย่างเดียว ไม่ได้อ่านเสียงจริง */
export function VoiceRing({ active, children }: VoiceRingProps) {
  return (
    <div className={active ? 'voice-ring active' : 'voice-ring'}>
      <div aria-hidden="true">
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
