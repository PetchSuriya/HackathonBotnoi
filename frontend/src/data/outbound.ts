// ข้อมูลจำลองของหน้าโทรออก
// TODO: เปลี่ยนให้สั่งโทรและดึงประวัติผ่าน API จริง
import { formatTime, getCalls } from './analysis'
import type { Result } from './analysis'
import { ALL } from './dashboard'

export interface OutboundCall {
  id: string
  phone: string
  agent: string
  time: string
  status: Result | 'กำลังโทร'
  seconds: number
}

export interface MetadataRow {
  id: number
  key: string
  value: string
}

/** ระบบเติมให้เอง ผู้ใช้จึงตั้งชื่อซ้ำไม่ได้ */
export const CALLER_KEY = 'callerNumber'

export const RECENT_CALLS: OutboundCall[] = getCalls(ALL, 1)
  .slice(0, 5)
  .map((call) => ({
    id: call.id,
    phone: call.contact,
    agent: call.agent,
    time: formatTime(call.time),
    status: call.result,
    seconds: call.seconds,
  }))

/** คืนเบอร์รูปแบบ 0xxxxxxxxx หรือค่าว่างถ้าไม่ใช่เบอร์ไทย */
export function parsePhone(value: string) {
  const number = value.replace(/[\s()-]/g, '').replace(/^\+66/, '0')
  return /^0(?:[689]\d{8}|[2-57]\d{7})$/.test(number) ? number : ''
}

export const maskPhone = (number: string) => `${number.slice(0, number.length - 7)}-xxx-${number.slice(-4)}`

export function getMetadataError(rows: MetadataRow[]) {
  const filled = rows.filter((row) => row.key.trim() || row.value.trim())
  const keys = filled.map((row) => row.key.trim())
  if (keys.includes('')) return 'กรุณาใส่ key ให้ครบทุกแถวที่มี value'
  if (keys.includes(CALLER_KEY)) return `ไม่ต้องใส่ ${CALLER_KEY} ระบบส่งให้อัตโนมัติ`
  if (new Set(keys).size < keys.length) return 'มี key ซ้ำกัน กรุณาใช้ชื่อไม่ซ้ำ'
  return ''
}
