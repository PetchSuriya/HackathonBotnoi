// ข้อมูลจำลองของแชทบอท ใช้ร่วมกันในหน้า Chatbots, Chat test และช่องทางฝั่ง Chat
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import { INITIAL_CONNECTIONS } from './chatChannels'
import type { Connections } from './chatChannels'
import { createStore } from './storage'
import { t } from '../i18n'

export const TONES = [t('เป็นกันเอง'), t('สุภาพทางการ')] as const
export type Tone = (typeof TONES)[number]
/** สิ่งที่บอททำเมื่อเจอคำถามที่ตอบไม่ได้ */
export const FALLBACKS = [t('ส่งต่อให้ทีมงาน'), t('ขอเบอร์ไว้ติดต่อกลับ')] as const
export type Fallback = (typeof FALLBACKS)[number]

export interface ChatAgent {
  name: string
  description: string
  tone: Tone
  fallback: Fallback
  connections: Connections
}

const DETAILS: Record<string, Pick<ChatAgent, 'description' | 'tone' | 'fallback'>> = {
  [t('แชทร้านค้า')]: { description: t('ตอบเรื่องสินค้า ราคา และการสั่งซื้อ'), tone: t('เป็นกันเอง'), fallback: t('ขอเบอร์ไว้ติดต่อกลับ') },
  [t('แชทหลังการขาย')]: { description: t('แจ้งสถานะพัสดุและรับเรื่องเปลี่ยนคืนสินค้า'), tone: t('สุภาพทางการ'), fallback: t('ส่งต่อให้ทีมงาน') },
}

export const INITIAL_CHAT_AGENTS: ChatAgent[] = Object.entries(INITIAL_CONNECTIONS).map(([name, connections]) => ({ name, ...DETAILS[name], connections }))

export const { load: loadChatAgents, save: saveChatAgents } = createStore('botnoi-demo-chatbots', INITIAL_CHAT_AGENTS)

const BOT_COLORS = ['violet', 'blue', 'green', 'amber', 'red']
/** สีประจำบอท นับจากท้าย บอทใหม่ที่แทรกด้านบนจึงไม่ทำให้สีของตัวเดิมเปลี่ยน */
export const getBotColor = (bots: ChatAgent[], index: number) => BOT_COLORS[(bots.length - 1 - index) % BOT_COLORS.length]

/** บอทที่เชื่อมช่องทางแล้วคือบอทที่ตอบลูกค้าจริง ที่เหลือเป็นแบบร่าง */
export const isLive = ({ connections }: ChatAgent) => Boolean(connections.line || connections.website)

export const GREETINGS: Record<Tone, string> = {
  [t('เป็นกันเอง')]: t('สวัสดีค่า มีอะไรให้ช่วย ทักมาได้เลยน้า 😊'),
  [t('สุภาพทางการ')]: t('สวัสดีค่ะ ยินดีให้บริการ ต้องการสอบถามเรื่องใดคะ'),
}
export const FALLBACK_REPLIES: Record<Fallback, string> = {
  [t('ส่งต่อให้ทีมงาน')]: t('ขออภัยค่ะ เรื่องนี้ยังไม่มีข้อมูล ขอส่งต่อให้ทีมงานช่วยตอบนะคะ'),
  [t('ขอเบอร์ไว้ติดต่อกลับ')]: t('ขออภัยค่ะ เรื่องนี้ยังไม่มีข้อมูล ฝากเบอร์ไว้ให้ทีมงานติดต่อกลับได้ไหมคะ?'),
}

/** ทางลัดสำหรับคนที่ยังนึกไม่ออกว่าจะเริ่มเล่ายังไง */
export const IDEAS = [
  { label: t('☕ ร้านกาแฟ'), text: t('ร้านกาแฟ ตอบเรื่องเมนูและรับจองโต๊ะ') },
  { label: t('🩺 คลินิก'), text: t('คลินิก ตอบเรื่องบริการและรับนัดหมาย') },
  { label: t('🛍️ ร้านออนไลน์'), text: t('ร้านออนไลน์ ตอบเรื่องราคาและค่าส่ง') },
]

/** คำถามตายตัวของบทสนทนาจำลอง ถามต่อจากที่ผู้ใช้เล่า */
export const BUILD_QUESTIONS: { text: string; options?: readonly string[] }[] = [
  { text: t('รับทราบครับ อยากให้บอทคุยกับลูกค้าแบบไหน?'), options: TONES },
  { text: t('ถ้าเจอคำถามที่ตอบไม่ได้ ให้ทำยังไงดี?'), options: FALLBACKS },
  { text: t('ข้อสุดท้าย ตั้งชื่อบอทตัวนี้ว่าอะไรดี?') },
]
