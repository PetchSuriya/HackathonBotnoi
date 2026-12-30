// ข้อมูลจำลองของหน้าทดสอบแชท คำตอบเลือกจากคำสำคัญในข้อความ
// TODO: เปลี่ยน getReply ให้เรียก agent จริงผ่าน API
import { FALLBACK_REPLIES, GREETINGS, INITIAL_CHAT_AGENTS } from './chatbots'
import type { ChatAgent } from './chatbots'
import { TOOL_EXAMPLES } from './tools'

export interface ChatLine {
  from: 'user' | 'agent'
  text: string
  /** เครื่องมือที่ agent ใช้เพื่อตอบข้อความนี้ */
  tool?: string
}

export interface TestChat {
  id: string
  agent: string
  /** ว่างจนกว่าจะส่งข้อความแรก */
  title: string
  lines: ChatLine[]
}

interface Reply {
  question: string
  keywords: string[]
  text: string
  tool?: string
}

// ชื่อเครื่องมือตรงกับหน้า Tools
const [ORDER_STATUS, BOOKING] = TOOL_EXAMPLES.map((tool) => tool.name)

const REPLIES: Record<string, Reply[]> = {
  แชทร้านค้า: [
    { question: 'ออร์เดอร์ A1024 ถึงไหนแล้ว', keywords: ['ออร์เดอร์', 'ออเดอร์', 'ถึงไหน', 'a1024'], text: 'ออร์เดอร์ A1024 ส่งออกจากร้านแล้วค่ะ คาดว่าถึงพรุ่งนี้ก่อน 18:00 น.', tool: ORDER_STATUS },
    { question: 'ค่าส่งเท่าไหร่', keywords: ['ค่าส่ง', 'จัดส่ง', 'ส่งฟรี'], text: 'ค่าส่ง 40 บาททั่วประเทศค่ะ สั่งครบ 800 บาทส่งฟรี' },
    { question: 'ขอนัดลองสินค้าที่ร้านพรุ่งนี้บ่ายสอง', keywords: ['นัด', 'จอง'], text: 'จองให้แล้วค่ะ ลองสินค้าที่ร้านพรุ่งนี้ 14:00 น.', tool: BOOKING },
    { question: 'ร้านเปิดกี่โมง', keywords: ['เปิด', 'ปิด', 'กี่โมง'], text: 'ร้านเปิดทุกวัน 10:00–20:00 น. ค่ะ ส่วนแชทถามได้ตลอดเลย' },
  ],
  แชทหลังการขาย: [
    { question: 'พัสดุ A1024 ถึงไหนแล้ว', keywords: ['พัสดุ', 'ถึงไหน', 'ติดตาม', 'a1024'], text: 'พัสดุ A1024 ออกจากศูนย์คัดแยกแล้วค่ะ คาดว่าถึงพรุ่งนี้ก่อน 18:00 น.', tool: ORDER_STATUS },
    { question: 'อยากเปลี่ยนสินค้า', keywords: ['เปลี่ยน', 'คืน'], text: 'เปลี่ยนได้ภายใน 7 วันหลังรับของค่ะ ขอเลขคำสั่งซื้อและรูปสินค้าได้ไหมคะ?' },
    { question: 'ขอคุยกับเจ้าหน้าที่', keywords: ['เจ้าหน้าที่', 'พนักงาน', 'คน'], text: 'ส่งเรื่องให้เจ้าหน้าที่แล้วค่ะ จะติดต่อกลับภายในวันนี้' },
  ],
}

/** บอทที่ผู้ใช้สร้างเองยังไม่มีบทตอบ จึงตอบจากสิ่งที่ตั้งค่าไว้ */
const getReplies = (agent: ChatAgent): Reply[] =>
  REPLIES[agent.name] ?? [
    { question: 'ช่วยอะไรได้บ้าง', keywords: ['ช่วย', 'ทำอะไร'], text: `ถามได้เลยค่ะ เรื่องที่ดูแลอยู่คือ “${agent.description}”` },
    { question: 'สวัสดี', keywords: ['สวัสดี', 'หวัดดี', 'hello'], text: GREETINGS[agent.tone] },
  ]

export const getSuggestions = (agent: ChatAgent) => getReplies(agent).map((reply) => reply.question)

export function getReply(agent: ChatAgent, message: string): ChatLine {
  const text = `${message.toLowerCase()} `
  const match = getReplies(agent).find(({ keywords }) => keywords.some((keyword) => text.includes(keyword)))
  return { from: 'agent', text: match?.text ?? FALLBACK_REPLIES[agent.fallback], tool: match?.tool }
}

const [SHOP, CARE] = INITIAL_CHAT_AGENTS

const startChat = (id: string, agent: ChatAgent, questions: string[]): TestChat => ({
  id,
  agent: agent.name,
  title: questions[0],
  lines: questions.flatMap((question) => [{ from: 'user' as const, text: question }, getReply(agent, question)]),
})

export const INITIAL_CHATS: TestChat[] = [
  startChat('shop-1', SHOP, ['ออร์เดอร์ A1024 ถึงไหนแล้ว', 'ขอนัดลองสินค้าที่ร้านพรุ่งนี้บ่ายสอง']),
  startChat('shop-2', SHOP, ['ค่าส่งเท่าไหร่']),
  startChat('shop-3', SHOP, ['ร้านเปิดกี่โมง']),
  startChat('shop-4', SHOP, ['มีหน้าร้านที่เชียงใหม่ไหม']),
  startChat('care-1', CARE, ['พัสดุ A1024 ถึงไหนแล้ว', 'ขอคุยกับเจ้าหน้าที่']),
  startChat('care-2', CARE, ['อยากเปลี่ยนสินค้า']),
]
