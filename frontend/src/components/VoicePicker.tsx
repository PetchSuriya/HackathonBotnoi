import { useRef, useState } from 'react'
import type { Voice, VoiceStatus } from '../data/voices'

export function VoiceSelect({ voices, value, onChange }: { voices: Voice[]; value: string; onChange: (voice: string) => void }) {
  return (
    <label className="field">
      เสียงพูด
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {/* เสียงที่บันทึกไว้อาจยังไม่อยู่ในรายชื่อ เช่น ระหว่างรอโหลด */}
        {!voices.some((voice) => voice.id === value) && <option>{value}</option>}
        {voices.map(({ id, style }) => (
          <option key={id} value={id}>
            {style ? `${id} (${style})` : id}
          </option>
        ))}
      </select>
    </label>
  )
}

/** ใส่ key เป็นชื่อเสียง เพื่อให้คลิปเดิมหยุดเมื่อเปลี่ยนเสียง */
export function VoiceSample({ voice, status }: { voice?: Voice; status: VoiceStatus }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle')
  const active = state === 'loading' || state === 'playing'

  const toggle = () => {
    const player = audio.current
    if (!player) return
    if (active) {
      player.pause()
      setState('idle')
      return
    }
    // คลิปที่โหลดพลาดต้องสั่งโหลดใหม่ก่อน จึงจะเล่นได้
    if (state === 'error') player.load()
    player.currentTime = 0
    setState('loading')
    // กดหยุดระหว่างโหลดก็เข้า catch แต่ไม่ใช่ข้อผิดพลาด
    player.play().catch((error: Error) => error.name !== 'AbortError' && setState('error'))
  }

  return (
    <>
      {voice && <audio ref={audio} src={voice.sample} preload="none" onPlaying={() => setState('playing')} onEnded={() => setState('idle')} />}
      <button type="button" className="text-button" disabled={!voice} onClick={toggle}>
        {active ? 'หยุดตัวอย่างเสียง' : 'ฟังตัวอย่างเสียง'}
      </button>
      <p className="muted field-hint" role="status">
        {state === 'error'
          ? 'เล่นตัวอย่างเสียงไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'
          : state === 'loading'
            ? 'กำลังโหลดเสียง…'
            : status === 'error'
              ? 'ดึงรายชื่อเสียงจาก BOTNOI Voice ไม่ได้ เลือกจากเสียงตั้งต้นไปก่อน'
              : 'เสียงจริงจาก BOTNOI Voice ข้อความในคลิปเป็นตัวอย่าง ไม่ใช่คำทักทายของคุณ'}
      </p>
    </>
  )
}
