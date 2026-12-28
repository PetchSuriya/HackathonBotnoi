// ข้อมูลจำลองของหน้า Tools
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import { CHAT_AGENTS } from './chatChannels'
import { AGENTS } from './dashboard'

export type ToolKind = 'api' | 'mcp'
export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

export interface ToolValues {
  name: string
  /** ใช้กับ kind 'api' เท่านั้น */
  method: string
  /** path ของ API หรือ URL ของเซิร์ฟเวอร์ MCP */
  target: string
}

export interface Tool extends ToolValues {
  id: string
  kind: ToolKind
  usedBy: string[]
  lastCalled: string
}

export const TOOL_KINDS: { id: ToolKind; label: string; title: string; detail: string }[] = [
  {
    id: 'api',
    label: 'Tools (API)',
    title: 'Tools (API) คืออะไร',
    detail: 'เชื่อม API ของคุณทีละตัว เช่น เช็กสถานะออร์เดอร์',
  },
  {
    id: 'mcp',
    label: 'MCP Tools',
    title: 'MCP Tools คืออะไร',
    detail: 'เชื่อมเซิร์ฟเวอร์ที่มีหลายเครื่องมือในครั้งเดียว (ขั้นสูง)',
  },
]

/** ตัวอย่างสำเร็จรูป ให้เลือกเมื่อยังไม่มี tool */
export const TOOL_EXAMPLES: ToolValues[] = [
  { name: 'เช็กสถานะออร์เดอร์', method: 'GET', target: '/orders/{id}' },
  { name: 'จองนัด', method: 'POST', target: '/booking' },
  { name: 'ส่ง SMS', method: 'POST', target: '/sms' },
]

export const INITIAL_TOOLS: Tool[] = [
  { ...TOOL_EXAMPLES[0], id: 'orders', kind: 'api', usedBy: [AGENTS[2], ...CHAT_AGENTS], lastCalled: '30 พ.ย. 19:45' },
  { ...TOOL_EXAMPLES[1], id: 'booking', kind: 'api', usedBy: [AGENTS[0], AGENTS[1], CHAT_AGENTS[0]], lastCalled: '30 พ.ย. 19:46' },
  { ...TOOL_EXAMPLES[2], id: 'sms', kind: 'api', usedBy: [], lastCalled: '' },
]
