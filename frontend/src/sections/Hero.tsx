import { useState } from 'react'
import { MicIcon, StopIcon } from '../components/Icons'
import { Select } from '../components/Select'
import { Transcript } from '../components/Transcript'
import { VoiceRing } from '../components/VoiceRing'
import { HERO_OPTIONS, HERO_TRANSCRIPT, INDUSTRIES, LINKS } from '../data/content'

const EXAMPLES = INDUSTRIES.map((industry) => industry.name)

export function Hero() {
  const [language, setLanguage] = useState(HERO_OPTIONS.languages[0])
  const [voice, setVoice] = useState(HERO_OPTIONS.voices[0])
  const [example, setExample] = useState(EXAMPLES[0])
  // เดโมจำลอง: ปุ่มสลับ animation เท่านั้น ยังไม่รับเสียงหรือต่อ Voicebot API
  const [isTalking, setIsTalking] = useState(false)

  return (
    <section id="hero" className="container center hero">
      <p className="pill">ลองพูดกับ AI ได้เลย · ไม่ต้อง login</p>
      <h1>
        เสียงเดียว ที่ดูแล
        <br />
        ลูกค้าทุกสาย
      </h1>
      <p className="lead">Voicebot ที่เรียนรู้จากเอกสารของคุณ รับสาย โทรออก ส่งต่อพนักงาน</p>

      <VoiceRing active={isTalking}>
        <button
          type="button"
          className="mic"
          aria-pressed={isTalking}
          onClick={() => setIsTalking((talking) => !talking)}
        >
          {isTalking ? <StopIcon /> : <MicIcon />}
          {isTalking ? 'หยุดคุย' : 'กดคุย'}
        </button>
      </VoiceRing>

      <div className="row center">
        <Select label="ภาษา" options={HERO_OPTIONS.languages} value={language} onChange={setLanguage} />
        <Select label="เสียง" options={HERO_OPTIONS.voices} value={voice} onChange={setVoice} />
        <Select label="ตัวอย่าง" options={EXAMPLES} value={example} onChange={setExample} />
      </div>

      <Transcript lines={HERO_TRANSCRIPT} />

      <div className="row center">
        <a className="button primary" href={LINKS.startFree}>
          เริ่มใช้ฟรี
        </a>
        <a className="button" href={LINKS.bookDemo}>
          จอง Demo
        </a>
      </div>
      <p className="muted">Voicebot พร้อมใช้ · Chatbot / Digital Human เร็วๆ นี้</p>
    </section>
  )
}
