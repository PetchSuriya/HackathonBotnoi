// ข้อมูลจำลองของหน้า Agents แชท ชื่อและช่องทางตรงกับหน้าช่องทางฝั่ง Chat
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import { INITIAL_CONNECTIONS } from './chatChannels'

export interface ChatAgent {
  id: string
  name: string
  description: string
  channels: string[]
  status: 'เผยแพร่แล้ว' | 'แบบร่าง'
}

const DESCRIPTIONS: Record<string, string> = {
  แชทร้านค้า: 'ตอบเรื่องสินค้า ราคา และการสั่งซื้อ',
  แชทหลังการขาย: 'แจ้งสถานะพัสดุและรับเรื่องเปลี่ยนคืนสินค้า',
}

export const INITIAL_CHAT_AGENTS: ChatAgent[] = Object.entries(INITIAL_CONNECTIONS).map(([name, { line, website }]) => ({
  id: name,
  name,
  description: DESCRIPTIONS[name],
  channels: [line && 'LINE', website && 'เว็บ'].filter(Boolean),
  status: 'เผยแพร่แล้ว',
}))

/** คำถามตายตัวของบทสนทนาจำลอง ข้อที่ไม่มีตัวเลือกคือการตั้งชื่อ */
export const BUILD_QUESTIONS: { text: string; options?: string[] }[] = [
  { text: 'รับทราบครับ อยากให้ agent คุยกับลูกค้าแบบไหน?', options: ['เป็นกันเอง', 'สุภาพทางการ'] },
  { text: 'ถ้าเจอคำถามที่ตอบไม่ได้ ให้ทำยังไงดี?', options: ['ส่งต่อให้ทีมงาน', 'ขอเบอร์ไว้ติดต่อกลับ'] },
  { text: 'ข้อสุดท้าย ตั้งชื่อ agent ตัวนี้ว่าอะไรดี?' },
]
