// Agent จริงบน BOTNOI Voicebot เรียกผ่านตัวกลางใน botnoi-proxy.ts ซึ่งเป็นคนเก็บ key
import type { ChatAgent } from './chatbots'

interface ReplyPart {
  type: string
  text?: string
}

/** ไม่มี key หรือเปิดจากไฟล์ที่ build แล้ว จะได้รายการว่าง ถ้ามี key แต่ต่อไม่ได้จะ throw */
export async function loadRealAgents(): Promise<ChatAgent[]> {
  const response = await fetch('/api/agents')
  if (!response.headers.get('content-type')?.includes('json')) return []
  if (!response.ok) throw new Error('ต่อ BOTNOI ไม่ได้')
  const agents: { id: string; name: string }[] = await response.json()
  return agents.map(({ id, name }) => ({ name, realId: id, description: 'Agent จริงบน BOTNOI', tone: 'สุภาพทางการ', fallback: 'ขอเบอร์ไว้ติดต่อกลับ', connections: { line: '', website: '' } }))
}

const ERRORS: Record<string, string> = {
  AUTH_DEVELOPER_SCOPE_MISSING: 'API key นี้ไม่มีสิทธิ์แชท ให้เปิดสิทธิ์ที่หน้า Developers ของ BOTNOI',
  CONVERSATIONS_AGENT_NOT_TEXT_CAPABLE: 'Agent ตัวนี้ตอบเป็นข้อความไม่ได้ ให้เลือกแบบที่รองรับแชท',
  CONVERSATIONS_CONVERSATION_BUSY: 'Agent ยังตอบข้อความก่อนหน้าไม่เสร็จ รอสักครู่แล้วลองใหม่',
}

const getError = (status: number, code = '') =>
  ERRORS[code] ??
  (status === 401
    ? 'API key ใช้ไม่ได้ ตรวจค่าในไฟล์ .env'
    : status === 404
      ? 'ไม่พบ Agent นี้ในบัญชีของ API key'
      : status === 429
        ? 'ส่งข้อความถี่เกินไป รอสักครู่แล้วลองใหม่'
        : 'ระบบแชทของ BOTNOI ขัดข้อง รอสักครู่แล้วลองใหม่ ระหว่างนี้ซ้อมกับบอทจำลองได้')

/** ส่งข้อความหา Agent จริง ข้อความใน error แสดงให้ผู้ใช้เห็นได้ */
export async function askRealAgent(agentId: string, user: string, text: string, signal: AbortSignal): Promise<string> {
  const response = await fetch(`/api/agents/${agentId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user, text }),
    signal,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(getError(response.status, data.code))
  const parts: ReplyPart[] = data.parts ?? []
  return data.text || parts.map((part) => part.text).filter(Boolean).join('\n') || 'Agent ตอบเป็นรูปหรือปุ่ม ซึ่งหน้านี้ยังแสดงไม่ได้'
}
