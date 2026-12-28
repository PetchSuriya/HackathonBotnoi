// ข้อมูลจำลองของหน้าสมาชิก
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง และใส่จำนวนที่นั่งตามแพ็กเกจ
import { DEMO_ACCOUNT } from './content'

export type Role = 'Owner' | 'Admin' | 'Member'

export interface Member {
  email: string
  /** ว่างจนกว่าจะตอบรับคำเชิญ */
  name: string
  role: Role
  status: 'ใช้งาน' | 'รอตอบรับ'
}

export const INVITE_ROLES: Role[] = ['Member', 'Admin']

export const SEATS = 5

export const INITIAL_MEMBERS: Member[] = [
  { email: DEMO_ACCOUNT.email, name: 'ใจดี ตัวอย่าง', role: 'Owner', status: 'ใช้งาน' },
  { email: 'admin@example.com', name: 'ตั้งใจ ตัวอย่าง', role: 'Admin', status: 'ใช้งาน' },
  { email: 'member@example.com', name: '', role: 'Member', status: 'รอตอบรับ' },
]
