// ข้อมูลจำลองของหน้าโปรไฟล์ของฉัน
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import { createStore } from './storage'
import { t } from '../i18n'

export const AVATAR_TONES = [
  { id: 'blue', label: t('ฟ้า') },
  { id: 'green', label: t('เขียว') },
  { id: 'violet', label: t('ม่วง') },
  { id: 'amber', label: t('ทอง') },
  { id: 'red', label: t('ส้มแดง') },
] as const
export type AvatarTone = (typeof AVATAR_TONES)[number]['id']

export const ALERTS = [
  { id: 'credit', label: t('เครดิตเหลือน้อย'), detail: t('เตือนก่อนโทรต่อไม่ได้') },
  { id: 'handoff', label: t('ลูกค้าขอคุยกับคน'), detail: t('เมื่อ Agent โอนสายหรือนัดโทรกลับ') },
  { id: 'campaign', label: t('แคมเปญโทรครบแล้ว'), detail: t('พร้อมสรุปว่ามีคนรับกี่สาย') },
  { id: 'weekly', label: t('สรุปรายสัปดาห์'), detail: t('จำนวนสายและผลการโทร ทุกวันจันทร์') },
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
  name: t('ใจดี ตัวอย่าง'),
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
