import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv } from 'vite'
import type { Connect, Plugin } from 'vite'

// ตัวกลางระหว่างหน้า Chat test กับ BOTNOI Voicebot ทำงานเฉพาะตอนรันในเครื่อง
// key อ่านจาก AGENT_API ใน .env ที่โฟลเดอร์นอกสุด และไม่ถูกส่งไปหน้าเว็บ
// เปิดให้ทำได้สองอย่างเท่านั้น: ดูรายชื่อ Agent และส่งข้อความแชท
const API = 'https://backend-voicebot-stg.botnoigroup.com'
const ENV_DIR = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const MAX_BODY = 10_000

function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}

/** รับเฉพาะคำขอจากหน้าเว็บของเราในเครื่องนี้ เว็บอื่นที่เปิดอยู่จะยืมใช้ key ไม่ได้ */
function isOwnPage({ headers }: IncomingMessage) {
  const host = headers.host ?? ''
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return false
  if (headers['sec-fetch-site'] && headers['sec-fetch-site'] !== 'same-origin') return false
  return !headers.origin || headers.origin === `http://${host}`
}

async function readJson(req: IncomingMessage) {
  let text = ''
  for await (const chunk of req.setEncoding('utf8')) {
    text += chunk
    if (text.length > MAX_BODY) throw new Error('ข้อความยาวเกินไป')
  }
  return JSON.parse(text)
}

async function callBotnoi(key: string, path: string, body?: unknown) {
  const response = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(45_000),
  })
  // ตอนระบบล่มจะได้หน้า HTML แทน JSON
  const data: any = await response.json().catch(() => null)
  return { status: response.ok && !data ? 502 : response.status, data }
}

const handle =
  (mode: string): Connect.NextHandleFunction =>
  async (req, res, next) => {
    const path = req.url?.split('?')[0]
    if (!path?.startsWith('/api/agents')) return next()
    if (!isOwnPage(req)) return send(res, 403, { code: 'NOT_ALLOWED' })
    const key = loadEnv(mode, ENV_DIR, 'AGENT_').AGENT_API?.trim()

    try {
      if (req.method === 'GET' && path === '/api/agents') {
        if (!key) return send(res, 200, [])
        const { status, data } = await callBotnoi(key, '/agents')
        if (status !== 200 || !Array.isArray(data)) return send(res, 502, { code: data?.code })
        return send(res, 200, data.map(({ agent_id, name }) => ({ id: agent_id, name })))
      }
      const agentId = path.match(/^\/api\/agents\/(agt_[0-9a-f]{12})\/messages$/)?.[1]
      if (req.method === 'POST' && agentId && key) {
        const { user, text } = await readJson(req)
        if (typeof user !== 'string' || typeof text !== 'string') return send(res, 400, { code: 'BAD_REQUEST' })
        const { status, data } = await callBotnoi(key, `/v1/agents/${agentId}/messages`, { end_user_id: user, message_id: crypto.randomUUID(), text })
        return send(res, status, status === 200 ? { text: data.text, parts: data.parts } : { code: data?.code })
      }
      send(res, 404, { code: 'NOT_FOUND' })
    } catch (error) {
      send(res, error instanceof SyntaxError ? 400 : 502, { code: 'PROXY_ERROR' })
    }
  }

export const botnoiProxy = (): Plugin => ({
  name: 'botnoi-proxy',
  configureServer: (server) => void server.middlewares.use(handle(server.config.mode)),
  configurePreviewServer: (server) => void server.middlewares.use(handle(server.config.mode)),
})
