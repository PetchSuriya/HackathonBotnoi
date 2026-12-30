// ข้อมูลจำลองของหน้าทีมและองค์กร
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง และใส่จำนวนที่นั่งตามแพ็กเกจ
import { DEMO_ACCOUNT } from './content'
import { createStore } from './storage'

export type Role = 'Owner' | 'Admin' | 'Member'

export interface Member {
  email: string
  /** ว่างจนกว่าจะตอบรับคำเชิญ */
  name: string
  role: Role
  status: 'ใช้งาน' | 'รอตอบรับ'
  /** วันที่เชิญ แบบ YYYY-MM-DD */
  invited?: string
}

export const INVITE_ROLES: Role[] = ['Member', 'Admin']

// TODO: สิทธิ์ของแต่ละบทบาทเป็นค่าสมมติ รอยืนยันกับระบบจริง
export const ROLE_DETAILS: Record<Role, string> = {
  Owner: 'ทำได้ทุกอย่าง รวมถึงการชำระเงินและการตั้งค่าองค์กร',
  Admin: 'จัดการ Agent เบอร์ ช่องทาง และเชิญสมาชิกได้',
  Member: 'ใช้งาน Agent และดูผลการโทรได้ แต่แก้การตั้งค่าไม่ได้',
}

export const SEATS = 5

export const BUSINESS_TYPES = ['ค้าปลีก', 'การเงิน', 'สุขภาพ', 'บริการลูกค้า', 'อื่น ๆ']

export interface ActivityEntry {
  id: number
  time: string
  who: string
  action: string
}

export interface Team {
  members: Member[]
  workspace: { name: string; business: string }
  activity: ActivityEntry[]
}

const OWNER = 'ใจดี ตัวอย่าง'

const INITIAL_TEAM: Team = {
  members: [
    { email: DEMO_ACCOUNT.email, name: OWNER, role: 'Owner', status: 'ใช้งาน' },
    { email: 'admin@example.com', name: 'ตั้งใจ ตัวอย่าง', role: 'Admin', status: 'ใช้งาน' },
    { email: 'member@example.com', name: '', role: 'Member', status: 'รอตอบรับ', invited: '2026-11-28' },
  ],
  workspace: { name: 'ร้านตัวอย่าง', business: 'ค้าปลีก' },
  // วันที่ตรงกับหน้า Developers และหน้าแพ็กเกจและเครดิต
  activity: [
    { id: 4, time: '28 พ.ย. 2569', who: OWNER, action: 'เชิญ member@example.com เป็น Member' },
    { id: 3, time: '26 พ.ย. 2569', who: OWNER, action: 'เติมเงิน ฿500' },
    { id: 2, time: '12 พ.ย. 2569', who: 'ตั้งใจ ตัวอย่าง', action: 'สร้าง API key “เซิร์ฟเวอร์หลัก”' },
    { id: 1, time: '12 ต.ค. 2569', who: OWNER, action: 'เติมเงิน ฿3,000' },
  ],
}

export const { load: loadTeam, save: saveTeam } = createStore('botnoi-demo-team', INITIAL_TEAM)
