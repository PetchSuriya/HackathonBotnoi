// สายจำลองรายสาย และตัวสร้างที่ฝั่ง Chat ใช้ร่วมกัน แตกจากข้อมูลชุดเดียวกับหน้า Dashboard จำนวนสายจึงตรงกันทั้งสองหน้า
// TODO: เปลี่ยน getCalls / getCallDetail ให้ดึงจาก API จริง
import { AGENTS, SOURCES, getRecords, noise } from './dashboard'
import type { CallRecord } from './dashboard'

export type Result = 'สำเร็จ' | 'ส่งต่อ' | 'ไม่สำเร็จ'
export const RESULTS: Result[] = ['สำเร็จ', 'ส่งต่อ', 'ไม่สำเร็จ']
/** ชื่อ class ของสีใน index.css */
export const RESULT_COLORS: Record<Result, string> = { สำเร็จ: 'success', ส่งต่อ: 'second', ไม่สำเร็จ: 'failed' }

export interface Call {
  id: string
  time: number
  /** เบอร์โทร หรือชื่อในช่องทางแชท */
  contact: string
  /** แหล่งสาย หรือช่องทางแชท */
  source: string
  customer: string
  agent: string
  result: Result
  seconds: number
  topic: string
  analysis: 'done' | 'waiting' | 'failed'
}

export interface Line {
  speaker: 'บอท' | 'ลูกค้า'
  text: string
}

export interface CallDetail {
  summary: string
  fields: { label: string; value: string; icon: 'user' | 'target' | 'calendar' | 'smile' }[]
  lines: Line[]
}

interface Outcome {
  need: string
  summary: (topic: string) => string
}

interface AnalysisConfig {
  agents: string[]
  sources: string[]
  getRecords: (agent: string, days: number) => CallRecord[]
  getContact: (seed: number, source: string, name: string) => Pick<Call, 'contact' | 'customer'>
  /** เรียงตาม agents */
  topics: Topic[][]
  /** ตอนจบเมื่อส่งต่อหรือไม่สำเร็จ ลูกค้าเริ่มก่อน */
  transferred: string[]
  failed: string[]
  outcomes: Record<Exclude<Result, 'สำเร็จ'>, Outcome>
}

interface Topic {
  name: string
  need: string
  appointment: string
  summary: string
  /** บอทกับลูกค้าพูดสลับกัน บอทเริ่มก่อน */
  opening: string[]
  success: string[]
}

// เรียงตาม AGENTS
const TOPICS: Topic[][] = [
  [
    {
      name: 'ยืนยันนัดหมาย',
      need: 'ยืนยันวันนัด',
      appointment: 'วันศุกร์ 14:00 น.',
      summary: 'ลูกค้ายืนยันนัดวันศุกร์ เวลา 14:00 น. และขอข้อความเตือนล่วงหน้า 1 วัน',
      opening: ['สวัสดีค่ะ น้องบอทน้อยโทรมายืนยันนัดหมายวันศุกร์ เวลา 14:00 น. ค่ะ', 'อ๋อ นัดวันศุกร์นี้ใช่ไหม', 'ใช่ค่ะ สะดวกมาตามเวลาเดิมไหมคะ'],
      success: ['สะดวก มาตามเวลาเดิมได้เลย', 'ยืนยันเรียบร้อยค่ะ ต้องการให้ส่งข้อความเตือนก่อนถึงวันนัดไหมคะ', 'ส่งมาก่อนสักหนึ่งวันนะ', 'ได้เลยค่ะ ขอบคุณค่ะ'],
    },
    {
      name: 'ต่ออายุสมาชิก',
      need: 'ต่ออายุสมาชิก 1 ปี',
      appointment: 'ไม่มี',
      summary: 'ลูกค้าตกลงต่ออายุสมาชิก 1 ปี และขอรับลิงก์ชำระเงินทาง SMS',
      opening: ['สวัสดีค่ะ น้องบอทน้อยโทรมาแจ้งว่าสมาชิกจะหมดอายุสิ้นเดือนนี้ค่ะ', 'ต่ออายุแล้วได้อะไรเพิ่มไหม', 'ต่อแบบ 1 ปี ใช้งานเพิ่มได้อีก 1 เดือนค่ะ สนใจไหมคะ'],
      success: ['งั้นต่อ 1 ปีเลย', 'ได้ค่ะ ให้ส่งลิงก์ชำระเงินทาง SMS ไหมคะ', 'ส่งมาที่เบอร์นี้ได้เลย', 'ส่งให้แล้วค่ะ ขอบคุณค่ะ'],
    },
  ],
  [
    {
      name: 'เสนอแพ็กเกจใหม่',
      need: 'ดูตัวอย่างแพ็กเกจสำหรับทีม',
      appointment: 'วันอังคาร 10:30 น.',
      summary: 'ลูกค้าสนใจแพ็กเกจสำหรับทีม 20 คน นัดดูตัวอย่างวันอังคาร เวลา 10:30 น.',
      opening: ['สวัสดีค่ะ โทรจากฝ่ายขาย มีแพ็กเกจใหม่สำหรับทีมมาแนะนำ สะดวกคุยสักครู่ไหมคะ', 'ได้ แพ็กเกจนี้ใช้ได้กี่คน', 'เริ่มต้นที่ 10 คน และเพิ่มจำนวนได้ค่ะ ทีมของคุณมีกี่คนคะ'],
      success: ['ประมาณ 20 คน อยากเห็นตัวอย่างก่อน', 'นัดดูตัวอย่างวันอังคาร เวลา 10:30 น. ได้ไหมคะ', 'ได้ วันอังคารสะดวก', 'นัดเรียบร้อยค่ะ แล้วพบกันค่ะ'],
    },
    {
      name: 'ติดตามใบเสนอราคา',
      need: 'แก้จำนวนในใบเสนอราคา',
      appointment: 'ไม่มี',
      summary: 'ลูกค้าได้รับใบเสนอราคาแล้ว ขอแก้จำนวนเป็น 15 ชุด และรอฉบับแก้ไขทางอีเมล',
      opening: ['สวัสดีค่ะ โทรจากฝ่ายขาย ขอสอบถามว่าได้รับใบเสนอราคาแล้วไหมคะ', 'ได้รับแล้ว แต่ยังดูไม่ละเอียด', 'มีส่วนไหนอยากให้ปรับหรืออธิบายเพิ่มไหมคะ'],
      success: ['ขอแก้จำนวนเป็น 15 ชุด', 'ได้ค่ะ ส่งฉบับแก้ไขไปที่อีเมลเดิมนะคะ', 'ใช่ อีเมลเดิมเลย', 'รับทราบค่ะ จะส่งให้ภายในวันนี้ค่ะ'],
    },
  ],
  [
    {
      name: 'แจ้งสถานะพัสดุ',
      need: 'เปลี่ยนวันรับพัสดุ',
      appointment: 'พรุ่งนี้ ช่วงบ่าย',
      summary: 'ลูกค้าไม่อยู่บ้านวันนี้ ขอเลื่อนรับพัสดุเป็นพรุ่งนี้ช่วงบ่าย',
      opening: ['สวัสดีค่ะ โทรจากฝ่ายบริการลูกค้า พัสดุของคุณจะถึงวันนี้ค่ะ', 'วันนี้ไม่มีใครอยู่บ้านเลย', 'ต้องการเลื่อนเป็นวันอื่นไหมคะ'],
      success: ['ขอเป็นพรุ่งนี้ช่วงบ่าย', 'เลื่อนเป็นพรุ่งนี้ช่วงบ่ายให้แล้วค่ะ ใช้ที่อยู่เดิมนะคะ', 'ใช่ ที่อยู่เดิม', 'เรียบร้อยค่ะ ขอบคุณค่ะ'],
    },
    {
      name: 'สำรวจความพึงพอใจ',
      need: 'ให้คะแนนบริการ',
      appointment: 'ไม่มี',
      summary: 'ลูกค้าให้คะแนนบริการ 4 จาก 5 และอยากให้ตอบแชตเร็วขึ้น',
      opening: ['สวัสดีค่ะ โทรจากฝ่ายบริการลูกค้า ขอเวลา 1 นาทีสอบถามความพึงพอใจค่ะ', 'ได้ ถามมาเลย', 'ให้คะแนนบริการครั้งล่าสุดเท่าไรคะ จาก 1 ถึง 5'],
      success: ['ให้ 4', 'ขอบคุณค่ะ มีอะไรอยากให้ปรับปรุงไหมคะ', 'อยากให้ตอบแชตเร็วกว่านี้', 'บันทึกไว้แล้วค่ะ ขอบคุณสำหรับคำแนะนำค่ะ'],
    },
  ],
]

const TRANSFERRED = ['ขอคุยกับเจ้าหน้าที่ดีกว่า มีรายละเอียดอยากถามเพิ่ม', 'ได้ค่ะ กำลังโอนสายให้เจ้าหน้าที่ กรุณาถือสายรอสักครู่นะคะ', 'โอเค รอได้']
const FAILED = ['ตอนนี้ไม่สะดวกคุย', 'ให้ติดต่อกลับอีกครั้งช่วงไหนดีคะ', 'ไม่ต้องโทรมาแล้ว ขอบคุณ', 'รับทราบค่ะ ขออภัยที่รบกวนค่ะ']
const NAMES = ['กานต์', 'พลอย', 'ภูมิ', 'มินตรา', 'ธันวา', 'ฟ้า', 'ณัฐ', 'อรุณ', 'ใบเตย', 'ชลธี']
const PREFIXES = ['081', '089', '062', '095', '098']

const pick = <T,>(items: T[], seed: number) => items[Math.floor(noise(seed) * items.length)]

/** รายการและรายละเอียดของฝั่ง Voice หรือ Chat */
export function createAnalysis({ agents, sources, getRecords, getContact, topics, transferred, failed, outcomes }: AnalysisConfig) {
  const allTopics = topics.flat()
  const findTopic = (name: string) => allTopics.find((topic) => topic.name === name) ?? allTopics[0]

  function getCalls(agent: string, days: number): Call[] {
    const calls = getRecords(agent, days).flatMap((record) => {
      const a = agents.indexOf(record.agent)
      const base = (record.time / 3_600_000) * 600 + a * 200 + sources.indexOf(record.source) * 100
      const weights = Array.from({ length: record.total }, (_, i) => 0.6 + 0.8 * noise(base + i))
      const weightSum = weights.reduce((total, weight) => total + weight, 0)

      return weights.map((weight, i): Call => {
        const seed = base + i
        const failedResult: Result = noise(seed + 0.1) < 0.4 ? 'ส่งต่อ' : 'ไม่สำเร็จ'
        // เลื่อนลำดับ เพื่อไม่ให้สายที่รอวิเคราะห์ไปกองอยู่ที่ผลการโทรแบบเดียว
        const order = (i + Math.floor(record.total / 2)) % record.total
        return {
          id: String(seed),
          time: record.time + record.minutes[i] * 60_000,
          ...getContact(seed, record.source, `คุณ${pick(NAMES, seed + 0.5)}`),
          source: record.source,
          agent: record.agent,
          result: i < record.success ? 'สำเร็จ' : failedResult,
          seconds: Math.round((record.seconds * weight) / weightSum),
          topic: pick(topics[a], seed + 0.6).name,
          analysis: order < record.waiting ? 'waiting' : order < record.waiting + record.analysisFailed ? 'failed' : 'done',
        }
      })
    })
    return calls.sort((a, b) => b.time - a.time)
  }

  function getTexts(topic: Topic, result: Result) {
    const ending = { สำเร็จ: topic.success, ส่งต่อ: transferred, ไม่สำเร็จ: failed }[result]
    return [...topic.opening, ...ending]
  }

  function getCallDetail(call: Call): CallDetail {
    const topic = findTopic(call.topic)
    const outcome = call.result === 'สำเร็จ' ? null : outcomes[call.result]
    const summary = outcome ? outcome.summary(topic.name) : topic.summary
    const need = outcome ? outcome.need : topic.need
    const feeling = { สำเร็จ: 'พอใจ', ส่งต่อ: 'เป็นกลาง', ไม่สำเร็จ: 'ไม่พอใจ' }[call.result]
    return {
      summary,
      fields: [
        { label: 'ชื่อ', value: call.customer, icon: 'user' },
        { label: 'ความต้องการ', value: need, icon: 'target' },
        { label: 'นัดหมาย', value: call.result === 'สำเร็จ' ? topic.appointment : 'ไม่มี', icon: 'calendar' },
        { label: 'ความรู้สึก', value: feeling, icon: 'smile' },
      ],
      lines: getTexts(topic, call.result).map((text, i) => ({ speaker: i % 2 ? 'ลูกค้า' : 'บอท', text })),
    }
  }

  /** ค้นจากเบอร์ (มีหรือไม่มีขีดก็ได้) ชื่อ หัวข้อ และคำในบทสนทนา */
  function searchCalls(calls: Call[], query: string) {
    const text = query.trim().toLowerCase()
    if (!text) return calls
    const digits = text.replaceAll('-', '')
    const matched = new Set(
      allTopics.flatMap((topic) =>
        RESULTS.filter((result) => [topic.name, ...getTexts(topic, result)].some((line) => line.toLowerCase().includes(text))).map(
          (result) => topic.name + result,
        ),
      ),
    )
    return calls.filter(
      (call) => matched.has(call.topic + call.result) || (digits && call.contact.replaceAll('-', '').toLowerCase().includes(digits)),
    )
  }

  return { getCalls, getCallDetail, searchCalls }
}

export const voiceAnalysis = createAnalysis({
  agents: AGENTS,
  sources: SOURCES,
  getRecords,
  getContact: (seed, _source, name) => ({
    contact: `${pick(PREFIXES, seed + 0.3)}-xxx-${String(Math.floor(noise(seed + 0.4) * 10_000)).padStart(4, '0')}`,
    customer: name,
  }),
  topics: TOPICS,
  transferred: TRANSFERRED,
  failed: FAILED,
  outcomes: {
    ส่งต่อ: { need: 'คุยกับเจ้าหน้าที่', summary: (topic) => `ลูกค้าฟังเรื่อง${topic}แล้วมีรายละเอียดอยากถามเพิ่ม จึงโอนสายให้เจ้าหน้าที่` },
    ไม่สำเร็จ: { need: 'ไม่ให้โทรกลับ', summary: (topic) => `ติดต่อเรื่อง${topic} แต่ลูกค้าไม่สะดวกคุย และขอไม่ให้โทรกลับ` },
  },
})
export const { getCalls, getCallDetail, searchCalls } = voiceAnalysis

export const formatClock = (time: number) =>
  new Date(time).toLocaleTimeString('th-TH', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' })
export const formatDay = (time: number) =>
  new Date(time).toLocaleDateString('th-TH', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'short' })
export const formatTime = (time: number) =>
  new Date(time).toLocaleString('th-TH', { timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
