// ข้อมูลจำลองของหน้าบัญชี · Developers

// TODO: เปลี่ยน base URL, path และตัวอย่างโค้ดให้ตรงกับ API Documentation จริง
export const BASE_URL = 'https://api.example.com/v1'

export const CODE_SAMPLES = [
  {
    id: 'curl',
    label: 'cURL',
    code: `curl ${BASE_URL}/calls \\
  -H "Authorization: Bearer $BOTNOI_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "agentId": "botnoi",
    "to": "+6681xxxxxxx",
    "metadata": { "orderId": "A1024" }
  }'`,
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    code: `const response = await fetch("${BASE_URL}/calls", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.BOTNOI_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    agentId: "botnoi",
    to: "+6681xxxxxxx",
    metadata: { orderId: "A1024" },
  }),
});

console.log(await response.json());`,
  },
  {
    id: 'python',
    label: 'Python',
    code: `import os
import requests

response = requests.post(
    "${BASE_URL}/calls",
    headers={"Authorization": f"Bearer {os.environ['BOTNOI_API_KEY']}"},
    json={
        "agentId": "botnoi",
        "to": "+6681xxxxxxx",
        "metadata": {"orderId": "A1024"},
    },
)

print(response.json())`,
  },
]

export const CREDENTIALS = [
  { name: 'Developer key', use: 'เรียก API ของคุณเอง' },
  { name: 'Connector API key', use: 'ให้ระบบอื่นเรียกเข้ามา' },
  { name: 'Access token', use: 'ใช้ชั่วคราวจากเบราว์เซอร์' },
]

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
  { id: 'server', name: 'เซิร์ฟเวอร์หลัก', prefix: 'demo_7f3a', created: '12 พ.ย. 2569', lastUsed: '30 พ.ย. 19:46' },
]

/** token ของหน้าเว็บนี้ ใช้กับระบบจริงไม่ได้ */
export const ACCESS_TOKEN = { value: 'demo_session_token', expires: '30 พ.ย. 2569 20:46' }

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
  { id: 1, time: '30 พ.ย. 19:46:12', method: 'POST', path: '/calls', status: 201, milliseconds: 184 },
  { id: 2, time: '30 พ.ย. 19:45:58', method: 'GET', path: '/agents', status: 200, milliseconds: 62 },
  { id: 3, time: '30 พ.ย. 19:41:30', method: 'POST', path: '/calls', status: 400, milliseconds: 41 },
  { id: 4, time: '30 พ.ย. 19:38:07', method: 'GET', path: '/calls/a1024', status: 200, milliseconds: 75 },
  { id: 5, time: '30 พ.ย. 19:22:44', method: 'GET', path: '/calls/a0999', status: 404, milliseconds: 38 },
  { id: 6, time: '30 พ.ย. 18:57:19', method: 'POST', path: '/calls', status: 201, milliseconds: 201 },
  { id: 7, time: '30 พ.ย. 18:56:50', method: 'POST', path: '/calls', status: 401, milliseconds: 22 },
]
