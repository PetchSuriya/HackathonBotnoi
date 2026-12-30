// สายจำลองรายสาย แตกจากข้อมูลชุดเดียวกับหน้า Dashboard จำนวนสายจึงตรงกันทั้งสองหน้า
// TODO: เปลี่ยน getCalls / getCallDetail ให้ดึงจาก API จริง
import { AGENTS, SOURCES, getRecords, noise } from './dashboard'
import { LOCALE, t } from '../i18n'

export type Result = 'สำเร็จ' | 'ส่งต่อ' | 'ไม่สำเร็จ'
export const RESULTS: Result[] = [t('สำเร็จ'), t('ส่งต่อ'), t('ไม่สำเร็จ')]
/** ชื่อ class ของสีใน index.css */
export const RESULT_COLORS: Record<Result, string> = { [t('สำเร็จ')]: 'success', [t('ส่งต่อ')]: 'second', [t('ไม่สำเร็จ')]: 'failed' }

export interface Call {
  id: string
  time: number
  phone: string
  customer: string
  agent: string
  source: string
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
      name: t('ยืนยันนัดหมาย'),
      need: t('ยืนยันวันนัด'),
      appointment: t('วันศุกร์ 14:00 น.'),
      summary: t('ลูกค้ายืนยันนัดวันศุกร์ เวลา 14:00 น. และขอข้อความเตือนล่วงหน้า 1 วัน'),
      opening: [t('สวัสดีค่ะ น้องบอทน้อยโทรมายืนยันนัดหมายวันศุกร์ เวลา 14:00 น. ค่ะ'), t('อ๋อ นัดวันศุกร์นี้ใช่ไหม'), t('ใช่ค่ะ สะดวกมาตามเวลาเดิมไหมคะ')],
      success: [t('สะดวก มาตามเวลาเดิมได้เลย'), t('ยืนยันเรียบร้อยค่ะ ต้องการให้ส่งข้อความเตือนก่อนถึงวันนัดไหมคะ'), t('ส่งมาก่อนสักหนึ่งวันนะ'), t('ได้เลยค่ะ ขอบคุณค่ะ')],
    },
    {
      name: t('ต่ออายุสมาชิก'),
      need: t('ต่ออายุสมาชิก 1 ปี'),
      appointment: t('ไม่มี'),
      summary: t('ลูกค้าตกลงต่ออายุสมาชิก 1 ปี และขอรับลิงก์ชำระเงินทาง SMS'),
      opening: [t('สวัสดีค่ะ น้องบอทน้อยโทรมาแจ้งว่าสมาชิกจะหมดอายุสิ้นเดือนนี้ค่ะ'), t('ต่ออายุแล้วได้อะไรเพิ่มไหม'), t('ต่อแบบ 1 ปี ใช้งานเพิ่มได้อีก 1 เดือนค่ะ สนใจไหมคะ')],
      success: [t('งั้นต่อ 1 ปีเลย'), t('ได้ค่ะ ให้ส่งลิงก์ชำระเงินทาง SMS ไหมคะ'), t('ส่งมาที่เบอร์นี้ได้เลย'), t('ส่งให้แล้วค่ะ ขอบคุณค่ะ')],
    },
  ],
  [
    {
      name: t('เสนอแพ็กเกจใหม่'),
      need: t('ดูตัวอย่างแพ็กเกจสำหรับทีม'),
      appointment: t('วันอังคาร 10:30 น.'),
      summary: t('ลูกค้าสนใจแพ็กเกจสำหรับทีม 20 คน นัดดูตัวอย่างวันอังคาร เวลา 10:30 น.'),
      opening: [t('สวัสดีค่ะ โทรจากฝ่ายขาย มีแพ็กเกจใหม่สำหรับทีมมาแนะนำ สะดวกคุยสักครู่ไหมคะ'), t('ได้ แพ็กเกจนี้ใช้ได้กี่คน'), t('เริ่มต้นที่ 10 คน และเพิ่มจำนวนได้ค่ะ ทีมของคุณมีกี่คนคะ')],
      success: [t('ประมาณ 20 คน อยากเห็นตัวอย่างก่อน'), t('นัดดูตัวอย่างวันอังคาร เวลา 10:30 น. ได้ไหมคะ'), t('ได้ วันอังคารสะดวก'), t('นัดเรียบร้อยค่ะ แล้วพบกันค่ะ')],
    },
    {
      name: t('ติดตามใบเสนอราคา'),
      need: t('แก้จำนวนในใบเสนอราคา'),
      appointment: t('ไม่มี'),
      summary: t('ลูกค้าได้รับใบเสนอราคาแล้ว ขอแก้จำนวนเป็น 15 ชุด และรอฉบับแก้ไขทางอีเมล'),
      opening: [t('สวัสดีค่ะ โทรจากฝ่ายขาย ขอสอบถามว่าได้รับใบเสนอราคาแล้วไหมคะ'), t('ได้รับแล้ว แต่ยังดูไม่ละเอียด'), t('มีส่วนไหนอยากให้ปรับหรืออธิบายเพิ่มไหมคะ')],
      success: [t('ขอแก้จำนวนเป็น 15 ชุด'), t('ได้ค่ะ ส่งฉบับแก้ไขไปที่อีเมลเดิมนะคะ'), t('ใช่ อีเมลเดิมเลย'), t('รับทราบค่ะ จะส่งให้ภายในวันนี้ค่ะ')],
    },
  ],
  [
    {
      name: t('แจ้งสถานะพัสดุ'),
      need: t('เปลี่ยนวันรับพัสดุ'),
      appointment: t('พรุ่งนี้ ช่วงบ่าย'),
      summary: t('ลูกค้าไม่อยู่บ้านวันนี้ ขอเลื่อนรับพัสดุเป็นพรุ่งนี้ช่วงบ่าย'),
      opening: [t('สวัสดีค่ะ โทรจากฝ่ายบริการลูกค้า พัสดุของคุณจะถึงวันนี้ค่ะ'), t('วันนี้ไม่มีใครอยู่บ้านเลย'), t('ต้องการเลื่อนเป็นวันอื่นไหมคะ')],
      success: [t('ขอเป็นพรุ่งนี้ช่วงบ่าย'), t('เลื่อนเป็นพรุ่งนี้ช่วงบ่ายให้แล้วค่ะ ใช้ที่อยู่เดิมนะคะ'), t('ใช่ ที่อยู่เดิม'), t('เรียบร้อยค่ะ ขอบคุณค่ะ')],
    },
    {
      name: t('สำรวจความพึงพอใจ'),
      need: t('ให้คะแนนบริการ'),
      appointment: t('ไม่มี'),
      summary: t('ลูกค้าให้คะแนนบริการ 4 จาก 5 และอยากให้ตอบแชตเร็วขึ้น'),
      opening: [t('สวัสดีค่ะ โทรจากฝ่ายบริการลูกค้า ขอเวลา 1 นาทีสอบถามความพึงพอใจค่ะ'), t('ได้ ถามมาเลย'), t('ให้คะแนนบริการครั้งล่าสุดเท่าไรคะ จาก 1 ถึง 5')],
      success: [t('ให้ 4'), t('ขอบคุณค่ะ มีอะไรอยากให้ปรับปรุงไหมคะ'), t('อยากให้ตอบแชตเร็วกว่านี้'), t('บันทึกไว้แล้วค่ะ ขอบคุณสำหรับคำแนะนำค่ะ')],
    },
  ],
]

const TRANSFERRED = [t('ขอคุยกับเจ้าหน้าที่ดีกว่า มีรายละเอียดอยากถามเพิ่ม'), t('ได้ค่ะ กำลังโอนสายให้เจ้าหน้าที่ กรุณาถือสายรอสักครู่นะคะ'), t('โอเค รอได้')]
const FAILED = [t('ตอนนี้ไม่สะดวกคุย'), t('ให้ติดต่อกลับอีกครั้งช่วงไหนดีคะ'), t('ไม่ต้องโทรมาแล้ว ขอบคุณ'), t('รับทราบค่ะ ขออภัยที่รบกวนค่ะ')]
const NAMES = [t('กานต์'), t('พลอย'), t('ภูมิ'), t('มินตรา'), t('ธันวา'), t('ฟ้า'), t('ณัฐ'), t('อรุณ'), t('ใบเตย'), t('ชลธี')]
const PREFIXES = ['081', '089', '062', '095', '098']

const ALL_TOPICS = TOPICS.flat()
const findTopic = (name: string) => ALL_TOPICS.find((topic) => topic.name === name) ?? ALL_TOPICS[0]
const pick = <T,>(items: T[], seed: number) => items[Math.floor(noise(seed) * items.length)]

export function getCalls(agent: string, days: number): Call[] {
  const calls = getRecords(agent, days).flatMap((record) => {
    const a = AGENTS.indexOf(record.agent)
    const base = (record.time / 3_600_000) * 600 + a * 200 + SOURCES.indexOf(record.source) * 100
    const weights = Array.from({ length: record.total }, (_, i) => 0.6 + 0.8 * noise(base + i))
    const weightSum = weights.reduce((total, weight) => total + weight, 0)

    return weights.map((weight, i): Call => {
      const seed = base + i
      const failedResult: Result = noise(seed + 0.1) < 0.4 ? t('ส่งต่อ') : t('ไม่สำเร็จ')
      // เลื่อนลำดับ เพื่อไม่ให้สายที่รอวิเคราะห์ไปกองอยู่ที่ผลการโทรแบบเดียว
      const order = (i + Math.floor(record.total / 2)) % record.total
      return {
        id: String(seed),
        time: record.time + record.minutes[i] * 60_000,
        phone: `${pick(PREFIXES, seed + 0.3)}-xxx-${String(Math.floor(noise(seed + 0.4) * 10_000)).padStart(4, '0')}`,
        customer: t`คุณ${pick(NAMES, seed + 0.5)}`,
        agent: record.agent,
        source: record.source,
        result: i < record.success ? t('สำเร็จ') : failedResult,
        seconds: Math.round((record.seconds * weight) / weightSum),
        topic: pick(TOPICS[a], seed + 0.6).name,
        analysis: order < record.waiting ? 'waiting' : order < record.waiting + record.analysisFailed ? 'failed' : 'done',
      }
    })
  })
  return calls.sort((a, b) => b.time - a.time)
}

function getTexts(topic: Topic, result: Result) {
  const ending = { [t('สำเร็จ')]: topic.success, [t('ส่งต่อ')]: TRANSFERRED, [t('ไม่สำเร็จ')]: FAILED }[result]
  return [...topic.opening, ...ending]
}

export function getCallDetail(call: Call): CallDetail {
  const topic = findTopic(call.topic)
  const summary = {
    [t('สำเร็จ')]: topic.summary,
    [t('ส่งต่อ')]: t`ลูกค้าฟังเรื่อง${topic.name}แล้วมีรายละเอียดอยากถามเพิ่ม จึงโอนสายให้เจ้าหน้าที่`,
    [t('ไม่สำเร็จ')]: t`ติดต่อเรื่อง${topic.name} แต่ลูกค้าไม่สะดวกคุย และขอไม่ให้โทรกลับ`,
  }[call.result]
  const need = { [t('สำเร็จ')]: topic.need, [t('ส่งต่อ')]: t('คุยกับเจ้าหน้าที่'), [t('ไม่สำเร็จ')]: t('ไม่ให้โทรกลับ') }[call.result]
  const feeling = { [t('สำเร็จ')]: t('พอใจ'), [t('ส่งต่อ')]: t('เป็นกลาง'), [t('ไม่สำเร็จ')]: t('ไม่พอใจ') }[call.result]
  return {
    summary,
    fields: [
      { label: t('ชื่อ'), value: call.customer, icon: 'user' },
      { label: t('ความต้องการ'), value: need, icon: 'target' },
      { label: t('นัดหมาย'), value: call.result === t('สำเร็จ') ? topic.appointment : t('ไม่มี'), icon: 'calendar' },
      { label: t('ความรู้สึก'), value: feeling, icon: 'smile' },
    ],
    lines: getTexts(topic, call.result).map((text, i) => ({ speaker: i % 2 ? t('ลูกค้า') : t('บอท'), text })),
  }
}

/** ค้นจากเบอร์ (มีหรือไม่มีขีดก็ได้) หัวข้อ และคำในบทสนทนา */
export function searchCalls(calls: Call[], query: string) {
  const text = query.trim().toLowerCase()
  if (!text) return calls
  const digits = text.replaceAll('-', '')
  const matched = new Set(
    ALL_TOPICS.flatMap((topic) =>
      RESULTS.filter((result) => [topic.name, ...getTexts(topic, result)].some((line) => line.toLowerCase().includes(text))).map(
        (result) => topic.name + result,
      ),
    ),
  )
  return calls.filter(
    (call) => matched.has(call.topic + call.result) || (digits && call.phone.replaceAll('-', '').includes(digits)),
  )
}

export const formatClock = (time: number) =>
  new Date(time).toLocaleTimeString(LOCALE, { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' })
export const formatDay = (time: number) =>
  new Date(time).toLocaleDateString(LOCALE, { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'short' })
export const formatTime = (time: number) =>
  new Date(time).toLocaleString(LOCALE, { timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
