// ข้อมูลจำลองของหน้าบัญชี · Developers
import { parsePhone } from './outbound'
import { t } from '../i18n'

// TODO: เปลี่ยน base URL, path และตัวอย่างโค้ดให้ตรงกับ API Documentation จริง
export const BASE_URL = 'https://api.example.com/v1'

export const LANGUAGES = [
  { id: 'curl', label: 'cURL' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
] as const
export type LanguageId = (typeof LANGUAGES)[number]['id']

export const ENDPOINTS = [
  { id: 'call', label: t('สั่งให้ Agent โทรออก'), method: 'POST', path: '/calls' },
  { id: 'agents', label: t('ดูรายชื่อ Agent'), method: 'GET', path: '/agents' },
  { id: 'result', label: t('ดูผลของสาย'), method: 'GET', path: '/calls/{id}' },
] as const
export type EndpointId = (typeof ENDPOINTS)[number]['id']

interface RequestValues {
  agentId: string
  to: string
  orderId: string
  callId: string
}

type Json = string | { [key: string]: Json }

interface ApiRequest {
  method: 'GET' | 'POST'
  path: string
  body?: Record<string, Json>
}

export const SAMPLE_CALL: RequestValues = { agentId: 'botnoi', to: '081 000 0101', orderId: 'A1024', callId: 'a1024' }

/** เบอร์ไทยส่งเป็นรูปแบบสากล ถ้าใส่ผิดก็ส่งตามที่พิมพ์ เพื่อให้เห็น error จริง */
const toInternational = (value: string) => parsePhone(value).replace(/^0/, '+66') || value.trim()

export function buildRequest(endpoint: EndpointId, { agentId, to, orderId, callId }: RequestValues): ApiRequest {
  if (endpoint === 'agents') return { method: 'GET', path: '/agents' }
  if (endpoint === 'result') return { method: 'GET', path: `/calls/${encodeURIComponent(callId.trim())}` }
  const order = orderId.trim()
  return { method: 'POST', path: '/calls', body: { agentId, to: toInternational(to), ...(order && { metadata: { orderId: order } }) } }
}

/** object ชั้นในอยู่บรรทัดเดียว โค้ดจะได้สั้น */
const inline = (value: Json, key: (name: string) => string, [open, close]: [string, string]): string =>
  typeof value === 'string'
    ? JSON.stringify(value)
    : `${open}${Object.entries(value)
        .map(([name, item]) => `${key(name)}: ${inline(item, key, [open, close])}`)
        .join(', ')}${close}`

/** โค้ดที่คัดลอกไปใช้ได้ ของ request ที่เลือก */
export function buildCode(language: LanguageId, { method, path, body }: ApiRequest) {
  const url = `${BASE_URL}${path}`
  const quoted = (name: string) => JSON.stringify(name)
  const fields = (indent: string, key: (name: string) => string, braces: [string, string]) =>
    Object.entries(body ?? {}).map(([name, value]) => `${indent}${key(name)}: ${inline(value, key, braces)}`)

  if (language === 'curl') {
    const lines = [`curl ${url}`, '  -H "Authorization: Bearer $BOTNOI_API_KEY"']
    // ' ในค่าจะปิดข้อความของ shell ก่อนเวลา
    if (body) lines.push('  -H "Content-Type: application/json"', `  -d '{\n${fields('    ', quoted, ['{ ', ' }']).join(',\n').replaceAll("'", "'\\''")}\n  }'`)
    return lines.join(' \\\n')
  }
  if (language === 'javascript') {
    const auth = 'Authorization: `Bearer ${process.env.BOTNOI_API_KEY}`,'
    const options = body
      ? [`  method: "${method}",`, '  headers: {', `    ${auth}`, '    "Content-Type": "application/json",', '  },', '  body: JSON.stringify({', ...fields('    ', (name) => name, ['{ ', ' }']).map((line) => `${line},`), '  }),']
      : ['  headers: {', `    ${auth}`, '  },']
    return [`const response = await fetch("${url}", {`, ...options, '});', '', 'console.log(await response.json());'].join('\n')
  }
  return [
    'import os',
    'import requests',
    '',
    `response = requests.${method.toLowerCase()}(`,
    `    "${url}",`,
    `    headers={"Authorization": f"Bearer {os.environ['BOTNOI_API_KEY']}"},`,
    ...(body ? ['    json={', ...fields('        ', quoted, ['{', '}']).map((line) => `${line},`), '    },'] : []),
    ')',
    '',
    'print(response.json())',
  ].join('\n')
}

/** โค้ดของหน้าแรก */
export const CODE_SAMPLES = LANGUAGES.map((language) => ({
  ...language,
  code: buildCode(language.id, { method: 'POST', path: '/calls', body: { agentId: 'botnoi', to: '+6681xxxxxxx', metadata: { orderId: 'A1024' } } }),
}))

export interface ApiResponse {
  status: number
  milliseconds: number
  body: unknown
}

/** คำตอบจำลอง ตรวจตามลำดับเดียวกับ API ทั่วไป: key ก่อน แล้วค่อยดูข้อมูล */
export function sendDemoRequest(endpoint: EndpointId, values: RequestValues, hasKey: boolean, agents: { id: string; name: string }[]): ApiResponse {
  const fail = (status: number, milliseconds: number, code: string, message: string) => ({ status, milliseconds, body: { error: { code, message } } })
  if (!hasKey) return fail(401, 22, 'missing_api_key', 'Authorization header is required')
  if (endpoint === 'agents') return { status: 200, milliseconds: 62, body: { data: agents.map(({ id, name }) => ({ id, name })) } }
  if (endpoint === 'result') {
    const id = values.callId.trim()
    return id === SAMPLE_CALL.callId
      ? { status: 200, milliseconds: 75, body: { id, status: 'completed', durationSeconds: 42 } }
      : fail(404, 38, 'call_not_found', `No call with id "${id}"`)
  }
  if (!agents.some(({ id }) => id === values.agentId)) return fail(400, 41, 'invalid_agent', 'agentId is not a published agent')
  if (!parsePhone(values.to)) return fail(400, 41, 'invalid_phone', '"to" must be a Thai phone number')
  return { status: 201, milliseconds: 184, body: { id: SAMPLE_CALL.callId, status: 'ringing', agentId: values.agentId, to: toInternational(values.to) } }
}

const STATUS_TEXTS: Record<number, { title: string; help: string }> = {
  200: { title: t('สำเร็จ'), help: t('API ส่งข้อมูลกลับมาครบ ไม่ต้องทำอะไรเพิ่ม') },
  201: { title: t('สร้างสายแล้ว'), help: t('รับคำสั่งแล้วและกำลังโทรหาลูกค้า ใช้ id ที่ได้ไปดูผลของสายต่อ') },
  400: { title: t('ข้อมูลไม่ถูกต้อง'), help: t('ตรวจค่าที่ส่ง: เบอร์ต้องเป็นเบอร์ไทยที่ครบทุกหลัก และ agentId ต้องเป็น Agent ที่เผยแพร่แล้ว') },
  401: { title: t('ไม่มี key หรือ key ใช้ไม่ได้'), help: t('ใส่ API key ใน header ชื่อ Authorization และดูว่า key ยังไม่ถูกลบ') },
  404: { title: t('ไม่พบข้อมูลนี้'), help: t('ตรวจรหัสที่อยู่ท้าย URL เช่น รหัสสาย ว่าพิมพ์ถูกและเป็นของบัญชีนี้') },
}
/** แปล status code เป็นภาษาคน พร้อมวิธีแก้ */
export const describeStatus = (status: number) =>
  STATUS_TEXTS[status] ?? { title: status < 400 ? t('สำเร็จ') : t('ผิดพลาด'), help: t('ดูรายละเอียดใน API reference') }

export const DOCS = ['API reference', 'Getting started', 'Call from the browser']

export interface ApiKey {
  id: string
  name: string
  /** ส่วนต้นของ key ใช้แยกแต่ละอัน ไม่เก็บ key เต็ม */
  prefix: string
  created: string
  lastUsed: string
}

export const INITIAL_KEYS: ApiKey[] = [
  { id: 'server', name: t('เซิร์ฟเวอร์หลัก'), prefix: 'demo_7f3a', created: t('12 พ.ย. 2569'), lastUsed: t('30 พ.ย. 19:46') },
]

/** token ของหน้าเว็บนี้ ใช้กับระบบจริงไม่ได้ */
export const ACCESS_TOKEN = { value: 'demo_session_token', expires: t('30 พ.ย. 2569 20:46') }

/** key จำลอง ใช้กับระบบจริงไม่ได้ */
export const createDemoKey = () => `demo_${crypto.randomUUID().replaceAll('-', '')}`

export interface RequestEntry {
  id: number
  time: string
  method: string
  path: string
  status: number
  milliseconds: number
}

export const REQUESTS: RequestEntry[] = [
  { id: 1, time: t('30 พ.ย. 19:46:12'), method: 'POST', path: '/calls', status: 201, milliseconds: 184 },
  { id: 2, time: t('30 พ.ย. 19:45:58'), method: 'GET', path: '/agents', status: 200, milliseconds: 62 },
  { id: 3, time: t('30 พ.ย. 19:41:30'), method: 'POST', path: '/calls', status: 400, milliseconds: 41 },
  { id: 4, time: t('30 พ.ย. 19:38:07'), method: 'GET', path: '/calls/a1024', status: 200, milliseconds: 75 },
  { id: 5, time: t('30 พ.ย. 19:22:44'), method: 'GET', path: '/calls/a0999', status: 404, milliseconds: 38 },
  { id: 6, time: t('30 พ.ย. 18:57:19'), method: 'POST', path: '/calls', status: 201, milliseconds: 201 },
  { id: 7, time: t('30 พ.ย. 18:56:50'), method: 'POST', path: '/calls', status: 401, milliseconds: 22 },
]
