// ข้อมูลจำลองของหน้า Agents ชื่อและจำนวนสายตรงกับหน้า Dashboard
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import { AGENTS, ALL, summarize } from './dashboard'
import { loadNumbers } from './telephony'

export interface Agent {
  id: string
  name: string
  description: string
  channels: string[]
  status: 'เผยแพร่แล้ว' | 'แบบร่าง'
  language: string
  /** แบบร่างยังไม่มีสาย */
  callsToday: number | null
  edited: string
}

const callsToday = (agent: string) => summarize({ agent, source: ALL }, 1).total

/** ตรงกับเบอร์ที่ผูกไว้ในหน้าตั้งค่าเบอร์โทรศัพท์ */
const getChannels = (agent: string) => (loadNumbers().some((number) => number.agent === agent) ? ['เบอร์'] : [])

export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'botnoi',
    name: AGENTS[0],
    description: 'ยืนยันนัดหมายและแจ้งต่ออายุสมาชิก',
    channels: getChannels(AGENTS[0]),
    status: 'เผยแพร่แล้ว',
    language: 'ไทย',
    callsToday: callsToday(AGENTS[0]),
    edited: '28 พ.ย. 2569',
  },
  {
    id: 'sales',
    name: AGENTS[1],
    description: 'แนะนำแพ็กเกจและติดตามใบเสนอราคา',
    channels: getChannels(AGENTS[1]),
    status: 'เผยแพร่แล้ว',
    language: 'ไทย',
    callsToday: callsToday(AGENTS[1]),
    edited: '25 พ.ย. 2569',
  },
  {
    id: 'service',
    name: AGENTS[2],
    description: 'แจ้งสถานะพัสดุและสำรวจความพึงพอใจ',
    channels: getChannels(AGENTS[2]),
    status: 'เผยแพร่แล้ว',
    language: 'ไทย',
    callsToday: callsToday(AGENTS[2]),
    edited: '19 พ.ย. 2569',
  },
  {
    id: 'survey',
    name: 'ผู้ช่วยเก็บข้อมูล',
    description: 'เก็บข้อมูลผู้สมัครก่อนส่งให้ทีมงาน',
    channels: [],
    status: 'แบบร่าง',
    language: 'ไทย',
    callsToday: null,
    edited: '30 พ.ย. 2569',
  },
]

export const START_OPTIONS = [
  { id: 'chat', title: 'คุยเพื่อสร้าง (แนะนำ)', detail: 'เล่าว่าอยากให้ทำอะไร แล้วระบบสร้างให้' },
  { id: 'template', title: 'เริ่มจาก template', detail: 'บริการลูกค้า · นัดหมาย · ขาย · เก็บข้อมูล' },
  { id: 'manual', title: 'สร้างเอง', detail: 'ตั้งค่าทุกอย่างเอง' },
]

export const TEMPLATES = ['บริการลูกค้า', 'นัดหมาย', 'ขาย', 'เก็บข้อมูล']
