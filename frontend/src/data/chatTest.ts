// ข้อมูลจำลองของหน้าทดสอบแชท คำตอบเลือกจากคำสำคัญในข้อความ
// TODO: เปลี่ยน getReply ให้เรียก agent จริงผ่าน API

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

const REPLIES: Record<string, Reply[]> = {
  แชทร้านค้า: [
    { question: 'เสื้อยืดสีขาวมีไซซ์ M ไหม', keywords: ['ไซซ์', 'ไซส์', 'สต็อก', 'มีของ', 'สีขาว'], text: 'มีค่ะ เสื้อยืดสีขาวไซซ์ M เหลือ 8 ตัว รับกี่ตัวดีคะ?', tool: 'เช็กสต็อก' },
    { question: 'ค่าส่งเท่าไหร่', keywords: ['ค่าส่ง', 'จัดส่ง', 'ส่งฟรี'], text: 'ค่าส่ง 40 บาททั่วประเทศค่ะ สั่งครบ 800 บาทส่งฟรี' },
    { question: 'ขอสั่ง 2 ตัว', keywords: ['สั่ง', 'ซื้อ', 'รับ '], text: 'สร้างคำสั่งซื้อให้แล้วค่ะ เสื้อยืดสีขาวไซซ์ M 2 ตัว รวม 580 บาท', tool: 'สร้างคำสั่งซื้อ' },
    { question: 'ร้านเปิดกี่โมง', keywords: ['เปิด', 'ปิด', 'กี่โมง'], text: 'ร้านเปิดทุกวัน 10:00–20:00 น. ค่ะ ส่วนแชทถามได้ตลอดเลย' },
  ],
  แชทหลังการขาย: [
    { question: 'พัสดุ A1024 ถึงไหนแล้ว', keywords: ['พัสดุ', 'ถึงไหน', 'ติดตาม', 'a1024'], text: 'พัสดุ A1024 ออกจากศูนย์คัดแยกแล้วค่ะ คาดว่าถึงพรุ่งนี้ก่อน 18:00 น.', tool: 'เช็กสถานะพัสดุ' },
    { question: 'อยากเปลี่ยนสินค้า', keywords: ['เปลี่ยน', 'คืน'], text: 'เปลี่ยนได้ภายใน 7 วันหลังรับของค่ะ ขอเลขคำสั่งซื้อและรูปสินค้าได้ไหมคะ?' },
    { question: 'ขอคุยกับเจ้าหน้าที่', keywords: ['เจ้าหน้าที่', 'พนักงาน', 'คน'], text: 'ส่งเรื่องให้เจ้าหน้าที่แล้วค่ะ จะติดต่อกลับภายในวันนี้', tool: 'ส่งต่อเจ้าหน้าที่' },
  ],
}

const FALLBACK = 'ขออภัยค่ะ เรื่องนี้ยังไม่มีข้อมูล ให้ทีมงานติดต่อกลับดีไหมคะ?'

export const getSuggestions = (agent: string) => REPLIES[agent].map((reply) => reply.question)

export function getReply(agent: string, message: string): ChatLine {
  const text = `${message.toLowerCase()} `
  const match = REPLIES[agent].find(({ keywords }) => keywords.some((keyword) => text.includes(keyword)))
  return { from: 'agent', text: match?.text ?? FALLBACK, tool: match?.tool }
}

const startChat = (id: string, agent: string, questions: string[]): TestChat => ({
  id,
  agent,
  title: questions[0],
  lines: questions.flatMap((question) => [{ from: 'user' as const, text: question }, getReply(agent, question)]),
})

export const INITIAL_CHATS: TestChat[] = [
  startChat('shop-1', 'แชทร้านค้า', ['เสื้อยืดสีขาวมีไซซ์ M ไหม', 'ขอสั่ง 2 ตัว']),
  startChat('shop-2', 'แชทร้านค้า', ['ค่าส่งเท่าไหร่']),
  startChat('shop-3', 'แชทร้านค้า', ['ร้านเปิดกี่โมง']),
  startChat('shop-4', 'แชทร้านค้า', ['มีหน้าร้านที่เชียงใหม่ไหม']),
  startChat('care-1', 'แชทหลังการขาย', ['พัสดุ A1024 ถึงไหนแล้ว', 'ขอคุยกับเจ้าหน้าที่']),
  startChat('care-2', 'แชทหลังการขาย', ['อยากเปลี่ยนสินค้า']),
]
