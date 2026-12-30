import { useEffect, useState } from 'react'

// รายชื่อเสียงจริงของ BOTNOI Voice เป็น API สาธารณะ อ่านอย่างเดียว ไม่ใช้ key และไม่ส่งข้อมูลของผู้ใช้ออกไป
const VOICE_API = 'https://api-voice.botnoi.ai/openapi/v1/get_speaker_data_v2'
const SAMPLES = 'https://botnoi-voice.s3.ap-southeast-1.amazonaws.com'

export interface Voice {
  /** ค่าที่บันทึกใน Agent ขึ้นต้นด้วยเพศเสมอ บทสนทนาจำลองใช้เลือก ค่ะ/ครับ */
  id: string
  style: string
  sample: string
}

/** เสียงที่ flow สร้าง Agent ใช้ และใช้แทนเมื่อดึงรายชื่อจริงไม่ได้ */
export const STARTER_VOICES: Voice[] = [
  { id: 'ผู้หญิง · อลิสา', style: 'เสียงน่ารัก', sample: `${SAMPLES}/picture/alisa v2/sound_ati_v2.wav` },
  { id: 'ผู้หญิง · ไบโอ', style: 'เสียงนุ่มนวล', sample: `${SAMPLES}/picture/callcenter_bio/sound_callcenter_bio_v2.wav` },
  { id: 'ผู้ชาย · ใจดี', style: 'เสียงน่าเชื่อถือ', sample: `${SAMPLES}/picture/nut/sound_nut.wav` },
  { id: 'ผู้ชาย · เท็ดดี้', style: 'เสียงนุ่มนวล', sample: `${SAMPLES}/picture/teddy v2/sound_natthapong_v2.wav` },
]

interface Speaker {
  thai_name: string
  gender: string
  language: string
  voice_style: string[]
  audio: string
}

let request: Promise<Voice[]> | undefined

async function fetchVoices() {
  const response = await fetch(VOICE_API, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(`โหลดรายชื่อเสียงไม่ได้ (${response.status})`)
  const speakers: Speaker[] = await response.json()
  const voices = speakers
    // เอาเฉพาะเสียงที่ภาษาหลักเป็นไทย เสียงอังกฤษในรายการนี้ระบุเพศไม่ตรงหลายตัว
    .filter(({ language, audio }) => language === 'TH' && audio)
    .map(({ thai_name, gender, voice_style, audio }) => ({
      id: `${gender} · ${thai_name.replace(/[ _]v\d+$/i, '')}`,
      style: voice_style[0] ?? '',
      sample: audio,
    }))
  // บางชื่อมีซ้ำ เก็บตัวแรกไว้
  const unique = [...new Map(voices.toReversed().map((voice) => [voice.id, voice])).values()]
  if (!unique.length) throw new Error('รายชื่อเสียงว่าง')
  return unique.toSorted((a, b) => a.id.localeCompare(b.id, 'th'))
}

/** โหลดครั้งเดียวต่อหน้า ถ้าไม่สำเร็จ ครั้งหน้าลองใหม่ได้ */
function loadVoices() {
  request ??= fetchVoices().catch((error) => {
    request = undefined
    throw error
  })
  return request
}

export type VoiceStatus = 'loading' | 'ready' | 'error'

/** รายชื่อเสียงจริงจาก BOTNOI Voice ระหว่างรอหรือโหลดไม่ได้ ใช้เสียงตั้งต้นไปก่อน */
export function useVoices() {
  const [voices, setVoices] = useState(STARTER_VOICES)
  const [status, setStatus] = useState<VoiceStatus>('loading')

  useEffect(() => {
    let active = true
    loadVoices().then(
      (list) => {
        if (!active) return
        // เสียงตั้งต้นต้องอยู่เสมอ แม้ชื่อในระบบจริงจะเปลี่ยน
        setVoices([...list, ...STARTER_VOICES.filter(({ id }) => !list.some((voice) => voice.id === id))])
        setStatus('ready')
      },
      () => active && setStatus('error'),
    )
    return () => {
      active = false
    }
  }, [])

  return { voices, status }
}
