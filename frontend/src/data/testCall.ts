// สายทดสอบจำลองของหน้าแก้ไข Agent บทสนทนากำหนดไว้ล่วงหน้า เลือกตามหน้าที่ในคำสั่ง
// TODO: เปลี่ยนให้คุยกับ Agent จริงผ่าน API
import type { AgentValues } from './agents'
import type { CallDetail, Line, Result } from './analysis'

export const RING_SECONDS = 2
export const LINE_SECONDS = 2

const FIELDS = [
  { label: 'ชื่อ', icon: 'user' },
  { label: 'ความต้องการ', icon: 'target' },
  { label: 'นัดหมาย', icon: 'calendar' },
  { label: 'ความรู้สึก', icon: 'smile' },
] as const
type Fields = Partial<Record<(typeof FIELDS)[number]['label'], string>>

interface Step {
  text: string
  /** ข้อมูลที่สกัดได้เมื่อคุยถึงข้อความนี้ */
  fields?: Fields
}

interface Script {
  summary: string
  /** ลูกค้ากับบอทพูดสลับกัน ลูกค้าเริ่มก่อน เพราะบอทพูดคำทักทายไปแล้ว */
  steps: Step[]
}

const APPOINTMENT: Script = {
  summary: 'ลูกค้านัดหมายวันศุกร์ เวลา 14:00 น. และยืนยันวันเวลาเรียบร้อย',
  steps: [
    { text: 'อยากนัดวันศุกร์นี้ช่วงบ่ายครับ', fields: { ความต้องการ: 'นัดหมายวันศุกร์ช่วงบ่าย' } },
    { text: 'วันศุกร์มีเวลา 14:00 และ 15:30 น. ค่ะ สะดวกเวลาไหนคะ' },
    { text: 'บ่ายสองครับ' },
    { text: 'ได้ค่ะ ขอทราบชื่อผู้นัดด้วยนะคะ' },
    { text: 'กานต์ครับ', fields: { ชื่อ: 'คุณกานต์' } },
    { text: 'คุณกานต์ นัดวันศุกร์ เวลา 14:00 น. ถูกต้องไหมคะ' },
    { text: 'ถูกต้องครับ ขอบคุณครับ', fields: { นัดหมาย: 'วันศุกร์ 14:00 น.', ความรู้สึก: 'พอใจ' } },
    { text: 'บันทึกนัดให้แล้วค่ะ ขอบคุณค่ะ สวัสดีค่ะ' },
  ],
}

const SALES: Script = {
  summary: 'ลูกค้าสนใจแพ็กเกจสำหรับทีม 20 คน และนัดดูตัวอย่างวันอังคาร เวลา 10:00 น.',
  steps: [
    { text: 'กำลังหาแพ็กเกจให้ทีมอยู่ครับ', fields: { ความต้องการ: 'แพ็กเกจสำหรับทีม' } },
    { text: 'ใช้งานกันประมาณกี่คนคะ' },
    { text: 'ประมาณ 20 คนครับ อยากเห็นตัวอย่างก่อน', fields: { ความต้องการ: 'แพ็กเกจสำหรับทีม 20 คน' } },
    { text: 'ได้ค่ะ นัดดูตัวอย่างวันอังคาร เวลา 10:00 น. สะดวกไหมคะ' },
    { text: 'สะดวกครับ ผมชื่อภูมิ', fields: { ชื่อ: 'คุณภูมิ', นัดหมาย: 'วันอังคาร 10:00 น.', ความรู้สึก: 'พอใจ' } },
    { text: 'บันทึกนัดให้คุณภูมิแล้วค่ะ ขอบคุณค่ะ สวัสดีค่ะ' },
  ],
}

const COLLECT: Script = {
  summary: 'เก็บชื่อและเวลาที่สะดวกได้ครบ ลูกค้าขอให้ทีมงานติดต่อกลับหลัง 18:00 น.',
  steps: [
    { text: 'ถามได้เลยครับ' },
    { text: 'ขอทราบชื่อค่ะ' },
    { text: 'ธันวาครับ', fields: { ชื่อ: 'คุณธันวา' } },
    { text: 'ให้ทีมงานติดต่อกลับช่วงไหนดีคะ' },
    { text: 'หลังหกโมงเย็นครับ', fields: { ความต้องการ: 'ให้ติดต่อกลับหลัง 18:00 น.' } },
    { text: 'คุณธันวา สะดวกหลัง 18:00 น. ถูกต้องไหมคะ' },
    { text: 'ถูกต้องครับ', fields: { ความรู้สึก: 'เป็นกลาง' } },
    { text: 'ได้ข้อมูลครบแล้วค่ะ ขอบคุณค่ะ สวัสดีค่ะ' },
  ],
}

const SERVICE: Script = {
  summary: 'ลูกค้าสอบถามขั้นตอนการใช้บริการ และให้ทีมงานโทรกลับพรุ่งนี้ช่วงเช้า',
  steps: [
    { text: 'อยากสอบถามขั้นตอนการใช้บริการครับ', fields: { ความต้องการ: 'สอบถามขั้นตอนการใช้บริการ' } },
    { text: 'ได้ค่ะ ขอทราบชื่อด้วยนะคะ' },
    { text: 'ณัฐครับ', fields: { ชื่อ: 'คุณณัฐ' } },
    { text: 'ให้ทีมงานโทรกลับพร้อมรายละเอียดพรุ่งนี้ช่วงเช้า ดีไหมคะ' },
    { text: 'ดีครับ ขอบคุณครับ', fields: { นัดหมาย: 'โทรกลับพรุ่งนี้ช่วงเช้า', ความรู้สึก: 'พอใจ' } },
    { text: 'รับเรื่องให้คุณณัฐแล้วค่ะ ขอบคุณค่ะ สวัสดีค่ะ' },
  ],
}

const ENGLISH: Script = {
  summary: 'ลูกค้าสอบถามขั้นตอนการใช้บริการเป็นภาษาอังกฤษ และให้ทีมงานโทรกลับพรุ่งนี้ช่วงเช้า',
  steps: [
    { text: 'Yes, I would like to know how your service works.', fields: { ความต้องการ: 'สอบถามขั้นตอนการใช้บริการ' } },
    { text: 'Of course. May I have your name, please?' },
    { text: 'It is Alex.', fields: { ชื่อ: 'Alex' } },
    { text: 'Thank you, Alex. Can our team call you back tomorrow morning with the details?' },
    { text: 'That works. Thank you.', fields: { นัดหมาย: 'โทรกลับพรุ่งนี้ช่วงเช้า', ความรู้สึก: 'พอใจ' } },
    { text: 'You are welcome. Goodbye.' },
  ],
}

function pickScript({ language, prompt }: AgentValues) {
  if (language === 'อังกฤษ') return ENGLISH
  // ดูแค่บรรทัดหน้าที่ เพราะกติกามักพูดถึงเรื่องอื่นด้วย
  const duty = prompt.trim().split('\n')[0]
  if (/เก็บข้อมูล/.test(duty)) return COLLECT
  if (/นัด|จอง/.test(duty)) return APPOINTMENT
  if (/ขาย|แนะนำสินค้า/.test(duty)) return SALES
  return SERVICE
}

export interface TestCall {
  lines: Line[]
  /** ผลของสายเมื่อคุยไปแล้ว count ข้อความ */
  getResult: (count: number) => Omit<CallDetail, 'lines'> & { result: Result }
}

/** สายทดสอบจากค่าที่อยู่ในฟอร์ม บอทเริ่มด้วยคำทักทายที่ตั้งไว้ */
export function createTestCall(values: AgentValues): TestCall {
  const { steps, summary } = pickScript(values)
  const greeting = values.greeting.trim()
  const male = values.voice.startsWith('ผู้ชาย')
  const lines: Line[] = [
    { speaker: 'บอท', text: greeting },
    ...steps.map(({ text }, index): Line => {
      if (index % 2) return { speaker: 'บอท', text: male ? text.replace(/ค่ะ|คะ/g, 'ครับ') : text }
      // คำทักทายที่ถามว่าสะดวกไหม ลูกค้าควรตอบเรื่องนั้นก่อน
      return { speaker: 'ลูกค้า', text: index === 0 && greeting.includes('สะดวก') ? `สะดวกครับ ${text}` : text }
    }),
  ]

  return {
    lines,
    getResult: (count) => {
      const complete = count >= lines.length
      const found: Fields = Object.assign({}, ...steps.slice(0, Math.max(0, count - 1)).map((step) => step.fields))
      return {
        result: complete ? 'สำเร็จ' : 'ไม่สำเร็จ',
        summary: complete ? summary : 'วางสายก่อนจบบทสนทนา ข้อมูลที่ได้จึงอาจไม่ครบ',
        fields: FIELDS.map(({ label, icon }) => ({ label, icon, value: found[label] ?? (label === 'นัดหมาย' ? 'ไม่มี' : 'ยังไม่ได้ข้อมูล') })),
      }
    },
  }
}
