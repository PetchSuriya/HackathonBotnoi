// ข้อมูลจำลองของหน้า Tools
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import type { NavIconName } from '../components/Icons'
import { CHAT_AGENTS } from './chatChannels'
import { AGENTS } from './dashboard'
import { createStore } from './storage'

export type ToolKind = 'http' | 'relay' | 'handoff' | 'mcp'
export type ToolTab = 'api' | 'mcp'
export type AuthType = 'none' | 'bearer' | 'apiKey' | 'basic'
export type ParameterType = 'string' | 'number' | 'integer' | 'boolean'

export interface HeaderRow {
  id: string
  name: string
  value: string
}

export interface Parameter {
  id: string
  name: string
  type: ParameterType
  required: boolean
  description: string
}

export interface ToolValues {
  kind: ToolKind
  name: string
  description: string
  /** ใช้กับ kind 'http' เท่านั้น */
  method: string
  /** URL ของ API หรือของเซิร์ฟเวอร์ MCP */
  target: string
  /** ไม่เก็บรหัสลับไว้ในหน้าเว็บ จำแค่ว่าตั้งไว้แล้ว */
  auth: { type: AuthType; header: string; username: string; hasSecret: boolean }
  headers: HeaderRow[]
  timeout: string
  parameters: Parameter[]
  /** Agent ที่รับช่วงต่อ ใช้กับ kind 'handoff' */
  agents: string[]
}

export interface Tool extends ToolValues {
  id: string
  usedBy: string[]
  lastCalled: string
}

export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

export const TOOL_TABS: { id: ToolTab; label: string; detail: string }[] = [
  {
    id: 'api',
    label: 'Tools (API)',
    detail: 'เชื่อม API ของคุณทีละตัว เช่น เช็กสถานะออร์เดอร์',
  },
  {
    id: 'mcp',
    label: 'MCP Tools',
    detail: 'เชื่อมเซิร์ฟเวอร์ที่มีหลายเครื่องมือในครั้งเดียว (ขั้นสูง)',
  },
]

/** ประเภทที่เลือกได้เมื่อเพิ่ม Tool ในแท็บ Tools (API) */
export const TOOL_TYPES: { id: ToolKind; label: string; detail: string; namePlaceholder: string }[] = [
  { id: 'http', label: 'เรียก API', detail: 'ดึงหรือส่งข้อมูลกับระบบของคุณผ่าน URL', namePlaceholder: 'เช่น เช็กสถานะออร์เดอร์' },
  { id: 'relay', label: 'สั่งงานในแอป', detail: 'Client Relay: ให้เว็บหรือแอปของคุณทำงานเอง เช่น เปิดหน้าโปรโมชัน', namePlaceholder: 'เช่น เปิดหน้าโปรโมชัน' },
  { id: 'handoff', label: 'ส่งต่อ Agent', detail: 'Handoff: โอนบทสนทนาให้ Agent อื่นที่ถนัดกว่า', namePlaceholder: 'เช่น ส่งต่อฝ่ายขาย' },
]

export const AUTH_TYPES: { id: AuthType; label: string; secretLabel: string }[] = [
  { id: 'none', label: 'ไม่ใช้', secretLabel: '' },
  { id: 'bearer', label: 'Bearer token', secretLabel: 'Token' },
  { id: 'apiKey', label: 'API key', secretLabel: 'API key' },
  { id: 'basic', label: 'ชื่อผู้ใช้และรหัสผ่าน (Basic)', secretLabel: 'รหัสผ่าน' },
]

export const PARAMETER_TYPES: { id: ParameterType; label: string }[] = [
  { id: 'string', label: 'ข้อความ' },
  { id: 'number', label: 'ตัวเลข' },
  { id: 'integer', label: 'จำนวนเต็ม' },
  { id: 'boolean', label: 'ใช่ / ไม่ใช่' },
]

export const EMPTY_TOOL: ToolValues = {
  kind: 'http',
  name: '',
  description: '',
  method: 'GET',
  target: '',
  auth: { type: 'none', header: 'X-API-Key', username: '', hasSecret: false },
  headers: [],
  timeout: '30',
  parameters: [],
  agents: [],
}

export const createParameter = (name = '', change: Partial<Parameter> = {}): Parameter => ({
  id: crypto.randomUUID(),
  name,
  type: 'string',
  required: true,
  description: '',
  ...change,
})

/** ตัวอย่างสำเร็จรูป ให้เลือกเมื่อยังไม่มี tool */
export const TOOL_EXAMPLES: ToolValues[] = [
  {
    ...EMPTY_TOOL,
    name: 'เช็กสถานะออร์เดอร์',
    description: 'ใช้เมื่อลูกค้าถามว่าของถึงไหนแล้ว',
    target: 'https://api.example.com/orders/{id}',
    parameters: [createParameter('id', { description: 'เลขออร์เดอร์' })],
  },
  {
    ...EMPTY_TOOL,
    name: 'จองนัด',
    description: 'ใช้เมื่อลูกค้าเลือกวันและเวลานัดแล้ว',
    method: 'POST',
    target: 'https://api.example.com/booking',
    parameters: [createParameter('date', { description: 'วันที่นัด' }), createParameter('time', { description: 'เวลานัด' })],
  },
  {
    ...EMPTY_TOOL,
    name: 'ส่ง SMS',
    description: 'ใช้ส่งข้อความสรุปให้ลูกค้าหลังคุยจบ',
    method: 'POST',
    target: 'https://api.example.com/sms',
    parameters: [createParameter('phone', { description: 'เบอร์ลูกค้า' }), createParameter('message', { description: 'ข้อความที่จะส่ง' })],
  },
]

const INITIAL_TOOLS: Tool[] = [
  { ...TOOL_EXAMPLES[0], id: 'orders', usedBy: [AGENTS[2], ...CHAT_AGENTS], lastCalled: '30 พ.ย. 19:45' },
  { ...TOOL_EXAMPLES[1], id: 'booking', usedBy: [AGENTS[0], AGENTS[1], CHAT_AGENTS[0]], lastCalled: '30 พ.ย. 19:46' },
  { ...TOOL_EXAMPLES[2], id: 'sms', usedBy: [], lastCalled: '' },
]

export const { load: loadTools, save: saveTools } = createStore('botnoi-demo-tools', INITIAL_TOOLS)

export const tabOf = (kind: ToolKind): ToolTab => (kind === 'mcp' ? 'mcp' : 'api')

const METHOD_WORK: Record<string, string> = { GET: 'ดึงข้อมูล', POST: 'ส่งข้อมูล', PUT: 'แก้ข้อมูล', PATCH: 'แก้ข้อมูล', DELETE: 'ลบข้อมูล' }

/** งานของ Tool เป็นภาษาคนทั่วไป */
export function describeWork({ kind, method }: ToolValues) {
  if (kind === 'relay') return 'สั่งงานในแอป'
  if (kind === 'handoff') return 'ส่งต่อบทสนทนา'
  return kind === 'mcp' ? 'ใช้เครื่องมือในเซิร์ฟเวอร์' : METHOD_WORK[method]
}

/** ปลายทางที่ Tool ไปถึง รายละเอียดเชิงเทคนิคแยกไว้ใน detail */
export function describeTarget({ kind, method, target, agents, parameters }: ToolValues): {
  label: string
  icon: NavIconName
  place: string
  detail: string
} {
  if (kind === 'relay') {
    return { label: 'ทำงานที่', icon: 'globe', place: 'เว็บหรือแอปของคุณ', detail: parameters.map((item) => item.name).join(', ') }
  }
  if (kind === 'handoff') return { label: 'ส่งต่อให้', icon: 'agents', place: agents.join(', '), detail: '' }
  const url = URL.canParse(target) ? new URL(target) : null
  // ใช้ข้อความเดิมแทน pathname เพราะ URL แปลง {id} เป็นรหัส
  const path = url ? target.slice(target.indexOf(url.host) + url.host.length) : ''
  return {
    label: kind === 'mcp' ? 'เซิร์ฟเวอร์ MCP' : 'ระบบของคุณ',
    icon: 'cloud',
    place: url?.host ?? target,
    detail: kind === 'mcp' ? path : `${method} ${path || '/'}`,
  }
}

/* ---------- พารามิเตอร์แบบ JSON Schema ---------- */

export function toSchema(parameters: Parameter[]) {
  const named = parameters.filter((item) => item.name.trim())
  return JSON.stringify(
    {
      type: 'object',
      properties: Object.fromEntries(named.map(({ name, type, description }) => [name.trim(), { type, ...(description.trim() && { description: description.trim() }) }])),
      required: named.filter((item) => item.required).map((item) => item.name.trim()),
    },
    null,
    2,
  )
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const hasOnly = (value: Record<string, unknown>, keys: string[]) => Object.keys(value).every((key) => keys.includes(key))

/** รับเฉพาะรูปแบบที่ฟอร์มแสดงได้ครบ เพื่อไม่ให้ข้อมูลหายเมื่อสลับกลับ */
export function fromSchema(text: string): { parameters: Parameter[] } | { error: string } {
  let schema: unknown
  try {
    schema = JSON.parse(text)
  } catch {
    return { error: 'JSON ไม่ถูกต้อง ตรวจเครื่องหมาย , และ { } อีกครั้ง' }
  }
  if (!isObject(schema) || schema.type !== 'object' || !isObject(schema.properties ?? {}))
    return { error: 'ชั้นนอกสุดต้องเป็น "type": "object" และมี "properties"' }
  if (!hasOnly(schema, ['type', 'properties', 'required'])) return { error: 'ชั้นนอกสุดใช้ได้เฉพาะ type, properties และ required' }

  const properties = (schema.properties ?? {}) as Record<string, unknown>
  const required = schema.required ?? []
  if (!Array.isArray(required) || required.some((name) => typeof name !== 'string' || !Object.hasOwn(properties, name)))
    return { error: 'required ต้องเป็นรายชื่อที่มีอยู่ใน properties' }

  const parameters: Parameter[] = []
  for (const [name, value] of Object.entries(properties)) {
    const type = isObject(value) && PARAMETER_TYPES.find((item) => item.id === value.type)?.id
    if (!isObject(value) || !type) return { error: `“${name}” ใช้ type ได้เฉพาะ ${PARAMETER_TYPES.map((item) => item.id).join(', ')}` }
    if (!hasOnly(value, ['type', 'description']) || typeof (value.description ?? '') !== 'string')
      return { error: `“${name}” ใส่ได้เฉพาะ type และ description` }
    parameters.push(createParameter(name, { type, required: required.includes(name), description: (value.description as string) ?? '' }))
  }
  return { parameters }
}

/* ---------- ตรวจฟอร์ม ---------- */

export type ToolField = 'name' | 'target' | 'authHeader' | 'username' | 'secret' | 'headers' | 'timeout' | 'parameters' | 'agents'
export type ToolErrors = Partial<Record<ToolField, string>>
export type ToolStep = 'basics' | 'request' | 'parameters' | 'agents' | 'review'

export const STEP_LABELS: Record<ToolStep, string> = {
  basics: 'ข้อมูลหลัก',
  request: 'การเรียก API',
  parameters: 'พารามิเตอร์',
  agents: 'เลือก Agent',
  review: 'ตรวจสอบ',
}

const KIND_STEPS: Record<ToolKind, ToolStep[]> = {
  http: ['basics', 'request', 'parameters', 'review'],
  relay: ['basics', 'parameters', 'review'],
  handoff: ['basics', 'agents', 'review'],
  mcp: ['basics'],
}
export const getSteps = (kind: ToolKind) => KIND_STEPS[kind]

/** ขั้นที่มีช่องนี้อยู่ */
export const FIELD_STEPS: Record<ToolField, ToolStep> = {
  name: 'basics',
  target: 'request',
  authHeader: 'request',
  username: 'request',
  secret: 'request',
  headers: 'request',
  timeout: 'request',
  parameters: 'parameters',
  agents: 'agents',
}

const isHttpsUrl = (value: string) => URL.canParse(value) && new URL(value).protocol === 'https:' && !/\s/.test(value)
const HEADER_NAME = /^[\w-]+$/

/** ชื่อใน { } ของ URL ที่ยังไม่มีพารามิเตอร์ */
export function getMissingParameters({ kind, target, parameters }: ToolValues) {
  if (kind !== 'http') return []
  const names = [...target.matchAll(/\{(\w+)\}/g)].map((match) => match[1])
  return [...new Set(names)].filter((name) => !parameters.some((item) => item.name.trim() === name))
}

/** ตัดช่องว่างและแถวที่ไม่ได้กรอก */
export const cleanTool = (values: ToolValues): ToolValues => ({
  ...values,
  name: values.name.trim(),
  description: values.description.trim(),
  target: values.target.trim(),
  timeout: values.timeout.trim(),
  auth: { ...values.auth, header: values.auth.header.trim(), username: values.auth.username.trim() },
  headers: values.headers.map((row) => ({ ...row, name: row.name.trim(), value: row.value.trim() })).filter((row) => row.name || row.value),
  parameters: values.parameters
    .map((row) => ({ ...row, name: row.name.trim(), description: row.description.trim() }))
    .filter((row) => row.name || row.description),
})

/** values ต้องผ่าน cleanTool แล้ว */
export function getToolErrors(values: ToolValues, secret: string, existingNames: string[]): ToolErrors {
  const { kind, auth, headers, parameters } = values
  const errors: ToolErrors = {}
  if (!values.name) errors.name = 'กรุณาตั้งชื่อ Tool'
  else if (existingNames.includes(values.name)) errors.name = 'มี Tool ชื่อนี้แล้ว ลองใช้ชื่ออื่น'

  if ((kind === 'http' || kind === 'mcp') && !isHttpsUrl(values.target)) errors.target = 'กรุณาใส่ URL ที่ขึ้นต้นด้วย https:// และไม่มีช่องว่าง'

  if (kind === 'http') {
    if (auth.type === 'apiKey' && !HEADER_NAME.test(auth.header)) errors.authHeader = 'ชื่อ header ใช้ได้เฉพาะ a–z, 0–9, - และ _'
    if (auth.type === 'basic' && !auth.username) errors.username = 'กรุณาใส่ชื่อผู้ใช้'
    if (auth.type !== 'none' && !secret && !auth.hasSecret)
      errors.secret = `กรุณาใส่ ${AUTH_TYPES.find((item) => item.id === auth.type)?.secretLabel}`

    const names = headers.map((row) => row.name.toLowerCase())
    if (headers.some((row) => !HEADER_NAME.test(row.name))) errors.headers = 'ชื่อ header ต้องไม่ว่าง และใช้ได้เฉพาะ a–z, 0–9, - และ _'
    else if (names.includes('authorization')) errors.headers = 'ใส่ Authorization ที่ “การยืนยันตัวตน” แทน เพื่อไม่ให้คนอื่นเห็นรหัส'
    else if (new Set(names).size < names.length) errors.headers = 'มี header ชื่อซ้ำกัน'

    if (!/^\d+$/.test(values.timeout) || Number(values.timeout) < 1 || Number(values.timeout) > 120) errors.timeout = 'ใส่ได้ 1–120 วินาที'
  }

  if (kind === 'http' || kind === 'relay') {
    const names = parameters.map((row) => row.name)
    const missing = getMissingParameters(values)
    if (names.some((name) => !/^[A-Za-z_]\w*$/.test(name))) errors.parameters = 'ชื่อพารามิเตอร์ใช้ได้เฉพาะ a–z, 0–9 และ _ และต้องไม่ขึ้นต้นด้วยตัวเลข'
    else if (new Set(names).size < names.length) errors.parameters = 'มีพารามิเตอร์ชื่อซ้ำกัน'
    else if (missing.length) errors.parameters = `URL ใช้ {${missing.join('}, {')}} แต่ยังไม่มีพารามิเตอร์ชื่อนี้`
  }
  if (kind === 'handoff' && !values.agents.length) errors.agents = 'เลือก Agent ที่รับช่วงต่ออย่างน้อย 1 ตัว'
  return errors
}
