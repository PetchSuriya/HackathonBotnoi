// ข้อมูลจำลองของหน้าโทรออก
// TODO: เปลี่ยนให้สั่งโทรและดึงประวัติผ่าน API จริง
import { formatTime, getCalls } from './analysis'
import type { Result } from './analysis'
import { ALL } from './dashboard'
import { t } from '../i18n'

export interface OutboundCall {
  id: string
  phone: string
  agent: string
  time: string
  status: Result
  seconds: number
}

/** สายที่โทรจากหน้านี้ */
export interface LiveCall {
  id: string
  phone: string
  agent: string
  /** เวลาคุย ค่าติดลบคือยังรอปลายทางรับ */
  seconds: number
  /** ว่างคือสายยังไม่จบ */
  result?: Result
}

/** จำลอง: รอรับสาย 3 วินาที คุย 12 วินาที แล้วจบเอง */
export const RING_SECONDS = 3
export const TALK_SECONDS = 12
export const CUSTOMER_REPLY_AT = 6
export const CUSTOMER_REPLY = t('ครับ สะดวกคุยครับ')

export interface MetadataRow {
  id: number
  key: string
  value: string
}

/** ระบบเติมให้เอง ผู้ใช้จึงตั้งชื่อซ้ำไม่ได้ */
export const CALLER_KEY = 'callerNumber'

/** ข้อมูลที่ใช้บ่อย กดเพิ่มได้เลยไม่ต้องคิดชื่อ key เอง */
export const METADATA_HINTS = [
  { key: 'name', label: t('ชื่อลูกค้า'), example: t('เช่น คุณเอ') },
  { key: 'date', label: t('วันนัด'), example: t('เช่น 5 ธ.ค. 10:00') },
  { key: 'amount', label: t('ยอดเงิน'), example: t('เช่น 1,200 บาท') },
]

export const RECENT_CALLS: OutboundCall[] = getCalls(ALL, 1)
  .slice(0, 5)
  .map((call) => ({
    id: call.id,
    phone: call.phone,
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
  if (keys.includes('')) return t('กรุณาใส่ key ให้ครบทุกแถวที่มี value')
  if (keys.includes(CALLER_KEY)) return t`ไม่ต้องใส่ ${CALLER_KEY} ระบบส่งให้อัตโนมัติ`
  if (new Set(keys).size < keys.length) return t('มี key ซ้ำกัน กรุณาใช้ชื่อไม่ซ้ำ')
  return ''
}
