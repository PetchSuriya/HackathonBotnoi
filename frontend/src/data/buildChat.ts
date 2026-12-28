// บทสนทนาจำลองของ "คุยเพื่อสร้าง Agent" คำถามและการร่างข้อความกำหนดไว้ล่วงหน้า ไม่ได้ใช้ AI จริง
import type { Mode } from '../components/Sidebar'
import { CLOSING_RULE, LANGUAGES, VOICES, writePrompt } from './agents'

export interface BuildQuestion {
  /** ชื่อหัวข้อในหน้าสรุป */
  label: string
  text: string
  placeholder: string
  options: string[]
}

export interface AgentDraft {
  description: string
  greeting: string
  prompt: string
  voice: string
  language: string
  /** ใช้เฉพาะฝั่ง Chat */
  channels: string[]
}

const DUTIES = [
  { option: 'ตอบคำถามลูกค้า', name: 'ผู้ช่วยตอบคำถาม', rule: 'ตอบจากข้อมูลที่มีเท่านั้น ห้ามเดา' },
  { option: 'รับนัดหมายหรือจองคิว', name: 'ผู้ช่วยนัดหมาย', rule: 'ทวนวันและเวลาให้ลูกค้ายืนยันก่อนบันทึก' },
  { option: 'แนะนำสินค้าและช่วยขาย', name: 'ผู้ช่วยแนะนำสินค้า', rule: 'ถามการใช้งานและงบก่อนแนะนำ ห้ามเดาราคา' },
  { option: 'เก็บข้อมูลลูกค้า', name: 'ผู้ช่วยรับข้อมูล', rule: 'ถามทีละข้อ แล้วทวนข้อมูลทั้งหมดก่อนจบ' },
]

export const getBuildQuestions = (mode: Mode): BuildQuestion[] => [
  {
    label: 'ธุรกิจ',
    text: 'สวัสดีค่ะ มาสร้าง Agent ด้วยกันนะคะ ธุรกิจของคุณทำเกี่ยวกับอะไรคะ?',
    placeholder: 'เช่น ร้านกาแฟในเชียงใหม่',
    options: ['ร้านอาหาร', 'ร้านค้าออนไลน์', 'คลินิก', 'บริษัทประกันภัย'],
  },
  {
    label: 'หน้าที่',
    text: 'รับทราบค่ะ อยากให้ Agent ช่วยเรื่องอะไรเป็นหลักคะ?',
    placeholder: 'เช่น ตอบเรื่องเมนูและรับจองโต๊ะ',
    options: DUTIES.map((duty) => duty.option),
  },
  {
    label: 'น้ำเสียงและภาษา',
    text: 'ได้เลยค่ะ อยากให้คุยด้วยน้ำเสียงและภาษาแบบไหนคะ?',
    placeholder: 'เช่น สุภาพ เสียงผู้ชาย ภาษาไทย',
    options: ['เป็นกันเอง ภาษาไทย', 'สุภาพทางการ ภาษาไทย', 'สุภาพ ภาษาไทยและอังกฤษ'],
  },
  {
    label: 'ช่องทาง',
    text: mode === 'chat' ? 'ข้อสุดท้ายค่ะ จะให้ Agent ตอบแชทที่ช่องทางไหนคะ?' : 'ข้อสุดท้ายค่ะ จะให้ Agent ใช้โทรศัพท์แบบไหนคะ?',
    placeholder: mode === 'chat' ? 'เช่น LINE ของร้าน' : 'เช่น รับสายนอกเวลาทำการ',
    options: mode === 'chat' ? ['LINE', 'เว็บไซต์', 'LINE และเว็บไซต์'] : ['รับสาย', 'โทรออก', 'รับสายและโทรออก'],
  },
]

/** ชื่อที่แนะนำ เติมเลขต่อท้ายถ้ามีคนใช้แล้ว */
export function suggestName(duty: string, existingNames: string[]) {
  const base = DUTIES.find((item) => item.option === duty)?.name ?? 'ผู้ช่วยลูกค้า'
  let name = base
  for (let i = 2; existingNames.includes(name); i++) name = `${base} ${i}`
  return name
}

function getLanguage(tone: string) {
  if (!/อังกฤษ|english/i.test(tone)) return LANGUAGES[0]
  return /ไทย|thai/i.test(tone) ? LANGUAGES[2] : LANGUAGES[1]
}

/** ใช้ชื่อธุรกิจในคำทักทายเฉพาะเมื่อสั้นและฟังเป็นชื่อ ไม่ใช่ทั้งประโยคที่ผู้ใช้เล่า */
function getBusinessName(business: string) {
  const name = business.split('อยาก')[0].trim()
  return name.length <= 40 && /^(ร้าน|บริษัท|คลินิก|โรง|ธนาคาร|สถาบัน|ศูนย์)/.test(name) ? name : ''
}

/** ร่างค่าของ Agent จากคำตอบ เรียงตาม getBuildQuestions */
export function draftFromAnswers(mode: Mode, [business, duty, tone, channel]: string[]): AgentDraft {
  const male = /ผู้ชาย|ครับ/.test(tone)
  const friendly = tone.includes('กันเอง')
  const language = getLanguage(tone)
  const name = getBusinessName(business)
  const outbound = mode === 'voice' && channel.includes('โทรออก') && !channel.includes('รับสาย')
  const [end, ask] = male ? ['ครับ', 'ครับ'] : ['ค่ะ', 'คะ']

  const thaiGreeting = outbound
    ? `สวัสดี${end} ${name ? `ติดต่อจาก${name}` : 'ขอรบกวนเวลาสั้น ๆ '}${end} สะดวกคุยสักครู่ไหม${ask}`
    : `สวัสดี${end} ${name ? `${name}ยินดีให้บริการ${end} ` : ''}มีอะไรให้ช่วยไหม${ask}`
  const englishGreeting = outbound ? 'Hello, is now a good time to talk?' : 'Hello, how can I help you today?'

  return {
    description: duty.slice(0, 120),
    greeting: language === LANGUAGES[1] ? englishGreeting : thaiGreeting.replace(/ {2,}/g, ' '),
    prompt: writePrompt(duty, [
      `ธุรกิจ: ${business}`,
      `น้ำเสียงและภาษา: ${tone}`,
      `ช่องทาง: ${channel}`,
      ...DUTIES.filter((item) => item.option === duty).map((item) => item.rule),
      'ถ้าไม่มีข้อมูล ให้บอกตรง ๆ แล้วขอเบอร์ติดต่อกลับ',
      CLOSING_RULE,
    ]),
    voice: male ? VOICES[friendly ? 3 : 2] : VOICES[friendly ? 0 : 1],
    language,
    channels: mode === 'chat' ? [/line|ไลน์/i.test(channel) && 'LINE', /เว็บ|web/i.test(channel) && 'เว็บ'].filter((item) => item !== false) : [],
  }
}
