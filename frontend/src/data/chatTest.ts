// ข้อมูลจำลองของหน้าทดสอบแชท คำตอบเลือกจากคำสำคัญในข้อความ
// Agent จริงบน BOTNOI ใช้ realAgents.ts แทน getReply
import { FALLBACK_REPLIES, GREETINGS } from './chatbots'
import type { ChatAgent } from './chatbots'
import { createStore } from './storage'
import { TOOL_EXAMPLES } from './tools'

interface Answer {
  text: string
  /** เครื่องมือที่บอทใช้เพื่อตอบข้อความนี้ */
  tool?: string
  /** ไม่จริงเมื่อบอทไม่มีข้อมูล และตอบตามที่ตั้งไว้สำหรับกรณีนั้น */
  known: boolean
}

/** ถามหนึ่งครั้งพร้อมคำตอบ */
export interface TestTurn extends Answer {
  question: string
}

export type Verdict = 'good' | 'bad'

export interface BotTest {
  turns: TestTurn[]
  /** คะแนนต่อคำถาม ถามซ้ำแล้วใช้คะแนนเดิมจนกว่าจะเปลี่ยน */
  verdicts: Record<string, Verdict>
  /** รหัสคู่สนทนากับ Agent จริง เริ่มใหม่แล้วได้รหัสใหม่ Agent จึงไม่จำเรื่องเดิม */
  user?: string
}

export const EMPTY_TEST: BotTest = { turns: [], verdicts: {} }

/** ผลการซ้อมของแต่ละบอท ไปแก้หน้าอื่นแล้วกลับมายังอยู่ */
export const { load: loadTests, save: saveTests } = createStore<Record<string, BotTest>>('botnoi-demo-chattest', {})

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

/** คำถามที่บอทน่าจะไม่มีข้อมูล ไว้ดูว่าบอทรับมือยังไง */
const UNKNOWN_QUESTIONS: Record<string, string> = { แชทร้านค้า: 'มีหน้าร้านที่เชียงใหม่ไหม', แชทหลังการขาย: 'รับซ่อมสินค้าไหม' }

export const getSuggestions = (agent: ChatAgent) => getReplies(agent).map((reply) => reply.question)
export const getTestQuestions = (agent: ChatAgent) => [...getSuggestions(agent), UNKNOWN_QUESTIONS[agent.name] ?? 'มีโปรโมชันอะไรบ้าง']

export function getReply(agent: ChatAgent, message: string): Answer {
  const text = `${message.toLowerCase()} `
  const match = getReplies(agent).find(({ keywords }) => keywords.some((keyword) => text.includes(keyword)))
  return { text: match?.text ?? FALLBACK_REPLIES[agent.fallback], tool: match?.tool, known: Boolean(match) }
}
