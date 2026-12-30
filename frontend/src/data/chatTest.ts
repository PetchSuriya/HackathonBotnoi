// ข้อมูลจำลองของหน้าทดสอบแชท คำตอบเลือกจากคำสำคัญในข้อความ
// TODO: เปลี่ยน getReply ให้เรียก agent จริงผ่าน API
import { FALLBACK_REPLIES, GREETINGS } from './chatbots'
import type { ChatAgent } from './chatbots'
import { createStore } from './storage'
import { TOOL_EXAMPLES } from './tools'
import { t } from '../i18n'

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
  [t('แชทร้านค้า')]: [
    { question: t('ออร์เดอร์ A1024 ถึงไหนแล้ว'), keywords: [t('ออร์เดอร์'), t('ออเดอร์'), t('ถึงไหน'), 'a1024'], text: t('ออร์เดอร์ A1024 ส่งออกจากร้านแล้วค่ะ คาดว่าถึงพรุ่งนี้ก่อน 18:00 น.'), tool: ORDER_STATUS },
    { question: t('ค่าส่งเท่าไหร่'), keywords: [t('ค่าส่ง'), t('จัดส่ง'), t('ส่งฟรี')], text: t('ค่าส่ง 40 บาททั่วประเทศค่ะ สั่งครบ 800 บาทส่งฟรี') },
    { question: t('ขอนัดลองสินค้าที่ร้านพรุ่งนี้บ่ายสอง'), keywords: [t('นัด'), t('จอง')], text: t('จองให้แล้วค่ะ ลองสินค้าที่ร้านพรุ่งนี้ 14:00 น.'), tool: BOOKING },
    { question: t('ร้านเปิดกี่โมง'), keywords: [t('เปิด'), t('ปิด'), t('กี่โมง')], text: t('ร้านเปิดทุกวัน 10:00–20:00 น. ค่ะ ส่วนแชทถามได้ตลอดเลย') },
  ],
  [t('แชทหลังการขาย')]: [
    { question: t('พัสดุ A1024 ถึงไหนแล้ว'), keywords: [t('พัสดุ'), t('ถึงไหน'), t('ติดตาม'), 'a1024'], text: t('พัสดุ A1024 ออกจากศูนย์คัดแยกแล้วค่ะ คาดว่าถึงพรุ่งนี้ก่อน 18:00 น.'), tool: ORDER_STATUS },
    { question: t('อยากเปลี่ยนสินค้า'), keywords: [t('เปลี่ยน'), t('คืน')], text: t('เปลี่ยนได้ภายใน 7 วันหลังรับของค่ะ ขอเลขคำสั่งซื้อและรูปสินค้าได้ไหมคะ?') },
    { question: t('ขอคุยกับเจ้าหน้าที่'), keywords: [t('เจ้าหน้าที่'), t('พนักงาน'), t('คน')], text: t('ส่งเรื่องให้เจ้าหน้าที่แล้วค่ะ จะติดต่อกลับภายในวันนี้') },
  ],
}

/** บอทที่ผู้ใช้สร้างเองยังไม่มีบทตอบ จึงตอบจากสิ่งที่ตั้งค่าไว้ */
const getReplies = (agent: ChatAgent): Reply[] =>
  REPLIES[agent.name] ?? [
    { question: t('ช่วยอะไรได้บ้าง'), keywords: [t('ช่วย'), t('ทำอะไร')], text: t`ถามได้เลยค่ะ เรื่องที่ดูแลอยู่คือ “${agent.description}”` },
    { question: t('สวัสดี'), keywords: [t('สวัสดี'), t('หวัดดี'), 'hello'], text: GREETINGS[agent.tone] },
  ]

/** คำถามที่บอทน่าจะไม่มีข้อมูล ไว้ดูว่าบอทรับมือยังไง */
const UNKNOWN_QUESTIONS: Record<string, string> = { [t('แชทร้านค้า')]: t('มีหน้าร้านที่เชียงใหม่ไหม'), [t('แชทหลังการขาย')]: t('รับซ่อมสินค้าไหม') }

export const getSuggestions = (agent: ChatAgent) => getReplies(agent).map((reply) => reply.question)
export const getTestQuestions = (agent: ChatAgent) => [...getSuggestions(agent), UNKNOWN_QUESTIONS[agent.name] ?? t('มีโปรโมชันอะไรบ้าง')]

export function getReply(agent: ChatAgent, message: string): Answer {
  const text = `${message.toLowerCase()} `
  const match = getReplies(agent).find(({ keywords }) => keywords.some((keyword) => text.includes(keyword.toLowerCase())))
  return { text: match?.text ?? FALLBACK_REPLIES[agent.fallback], tool: match?.tool, known: Boolean(match) }
}
