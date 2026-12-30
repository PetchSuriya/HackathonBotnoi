// ข้อมูลจำลองของหน้าโปรไฟล์ของฉัน
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import { createStore } from './storage'

export const AVATAR_TONES = [
  { id: 'blue', label: 'ฟ้า' },
  { id: 'green', label: 'เขียว' },
  { id: 'violet', label: 'ม่วง' },
  { id: 'amber', label: 'ทอง' },
  { id: 'red', label: 'ส้มแดง' },
] as const
export type AvatarTone = (typeof AVATAR_TONES)[number]['id']

export const ALERTS = [
  { id: 'credit', label: 'เครดิตเหลือน้อย', detail: 'เตือนก่อนโทรต่อไม่ได้' },
  { id: 'handoff', label: 'ลูกค้าขอคุยกับคน', detail: 'เมื่อ Agent โอนสายหรือนัดโทรกลับ' },
  { id: 'campaign', label: 'แคมเปญโทรครบแล้ว', detail: 'พร้อมสรุปว่ามีคนรับกี่สาย' },
  { id: 'weekly', label: 'สรุปรายสัปดาห์', detail: 'จำนวนสายและผลการโทร ทุกวันจันทร์' },
] as const
export type AlertId = (typeof ALERTS)[number]['id']

export interface Profile {
  name: string
  phone: string
  tone: AvatarTone
  /** รูปแบบ data URL ว่างคือใช้ตัวอักษร */
  photo: string
  twoFactor: boolean
  alerts: Record<AlertId, { app: boolean; email: boolean }>
}

export const { load: loadProfile, save: saveProfile } = createStore<Profile>('botnoi-demo-profile', {
  name: 'ใจดี ตัวอย่าง',
  phone: '',
  tone: 'blue',
  photo: '',
  twoFactor: false,
  alerts: {
    credit: { app: true, email: true },
    handoff: { app: true, email: false },
    campaign: { app: true, email: false },
    weekly: { app: false, email: true },
  },
})

// รหัสสำหรับลองเปิด 2FA ใน mockup เท่านั้น
export const DEMO_CODE = '123456'
export const DEMO_SETUP_KEY = 'DEMO BOTN OI2F A000'
