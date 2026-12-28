// ข้อมูลจำลองของหน้าตั้งค่าเบอร์โทรศัพท์
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import type { NavIconName } from '../components/Icons'
import { PHONE_LINES } from './channels'
import { createStore } from './storage'

export type SetupId = 'botnoi' | 'team' | 'pbx'

export const SETUP_OPTIONS: { id: SetupId; badge?: string; icon: NavIconName; title: string; detail: string }[] = [
  {
    id: 'botnoi',
    badge: 'แนะนำ',
    icon: 'phone',
    title: 'ใช้เบอร์ของ Botnoi',
    detail: 'รับเบอร์ใหม่ เริ่มใช้ได้ทันที ไม่ต้องตั้งค่าเทคนิค',
  },
  {
    id: 'team',
    icon: 'user',
    title: 'ให้ทีม Botnoi ตั้งค่าให้',
    detail: 'มีเบอร์อยู่แล้ว แต่ไม่อยากตั้งเอง นัดทีมช่วยได้',
  },
  {
    id: 'pbx',
    badge: 'ขั้นสูง',
    icon: 'settings',
    title: 'เชื่อม PBX ของคุณเอง',
    detail: 'สำหรับทีม IT ตั้งค่า SIP trunk และ inbound / outbound route',
  },
]

export interface PhoneNumber {
  number: string
  agent: string
  outbound: boolean
}

const INITIAL_NUMBERS: PhoneNumber[] = PHONE_LINES.map((line, index) => ({
  number: line.label,
  agent: line.agent,
  outbound: index === 0,
}))

export const { load: loadNumbers, save: saveNumbers } = createStore('botnoi-demo-numbers', INITIAL_NUMBERS)

export const FREE_NUMBERS = ['02-xxx-1001', '02-xxx-1002', '02-xxx-1003']

export const TEAM_SLOTS = ['อ. 1 ธ.ค. 10:00', 'อ. 1 ธ.ค. 14:00', 'พ. 2 ธ.ค. 10:00', 'พ. 2 ธ.ค. 15:00']

export const PBX_ROUTES = [
  { id: 'inbound', label: 'รับสายเข้า (inbound)' },
  { id: 'outbound', label: 'โทรออก (outbound)' },
  { id: 'both', label: 'ทั้งสองทาง' },
]
