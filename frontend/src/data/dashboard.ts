// ข้อมูลจำลองทั้งหมดของหน้า Dashboard สุ่มแบบคงที่ ค่าเท่าเดิมทุกครั้งที่เปิด
// TODO: เปลี่ยน summarize / getSeries ให้ดึงจาก API จริง

const HOUR = 3_600_000
const DAY = 24 * HOUR
const END = Date.UTC(2026, 11, 1) // วันสุดท้ายของข้อมูลคือ 30 พ.ย. 2026
const HISTORY_DAYS = 366

export const ALL = 'ทั้งหมด'
export const AGENTS = ['น้องบอทน้อย', 'ฝ่ายขาย', 'บริการลูกค้า']
export const SOURCES = ['Outbound', 'Preview']
export const CREDIT_LEFT = 12480

export type Granularity = 'hour' | 'day' | 'week' | 'month'

export type Metric = 'total' | 'success' | 'failed'

export const METRICS: { id: Metric; label: string }[] = [
  { id: 'total', label: 'ทั้งหมด' },
  { id: 'success', label: 'สำเร็จ' },
  { id: 'failed', label: 'ไม่สำเร็จ' },
]

export const RANGES: { label: string; days: number; granularities: Granularity[] }[] = [
  { label: '7 วันล่าสุด', days: 7, granularities: ['day', 'hour'] },
  { label: '4 สัปดาห์ล่าสุด', days: 28, granularities: ['day', 'week'] },
  { label: '12 สัปดาห์ล่าสุด', days: 84, granularities: ['week', 'day'] },
  { label: '6 เดือนล่าสุด', days: 183, granularities: ['month', 'day'] },
]

export interface Filter {
  agent: string
  source: string
}

export interface Summary {
  total: number
  success: number
  failed: number
  seconds: number
  bySource: number[]
  analysis: { done: number; waiting: number; failed: number }
}

export interface Point {
  label: string
  /** ข้อความใต้แกน ว่างไว้ถ้าจุดนี้ไม่ต้องมีป้าย */
  tick: string
  total: number
  success: number
  failed: number
}

export interface CallRecord {
  time: number
  agent: string
  source: string
  total: number
  success: number
  seconds: number
  waiting: number
  analysisFailed: number
}

export function noise(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

function createRecords() {
  const records: CallRecord[] = []
  let seed = 1
  for (let hour = 0; hour < HISTORY_DAYS * 24; hour++) {
    const time = END - HISTORY_DAYS * DAY + hour * HOUR
    const date = new Date(time)
    const hourOfDay = date.getUTCHours()
    if (hourOfDay < 8 || hourOfDay > 19) continue
    const weekday = date.getUTCDay()
    const dayWeight = weekday === 0 ? 0.35 : weekday === 6 ? 0.55 : 1
    const hourWeight = 0.45 + 0.55 * Math.abs(Math.sin(((hourOfDay - 7) / 13) * Math.PI * 2))
    const isLastWeek = hour >= (HISTORY_DAYS - 7) * 24
    const growth = 0.7 + (0.5 * hour) / (HISTORY_DAYS * 24)

    AGENTS.forEach((agent, a) => {
      SOURCES.forEach((source, s) => {
        const volume = [11, 8, 6][a] * [1, 0.45][s] * dayWeight * hourWeight * growth
        const total = Math.round(volume * (0.6 + 0.8 * noise(seed++)))
        const rate = [0.78, 0.66, 0.72][a] + 0.08 * (growth - 0.7) * 2 + 0.16 * (noise(seed++) - 0.5) + (isLastWeek ? 0.04 : 0)
        const success = Math.min(total, Math.round(total * rate))
        const seconds = Math.round(total * ([128, 164, 146][a] - 24 * (growth - 0.7) + 30 * noise(seed++)))
        const waiting = Math.min(total, Math.round(total * 0.14 * noise(seed++) + 0.12))
        const analysisFailed = Math.min(total - waiting, noise(seed++) > 0.86 ? 1 : 0)
        records.push({ time, agent, source, total, success, seconds, waiting, analysisFailed })
      })
    })
  }
  return records
}

const RECORDS = createRecords()

function select({ agent, source }: Filter, start: number, end: number) {
  return RECORDS.filter(
    (record) =>
      record.time >= start &&
      record.time < end &&
      (agent === ALL || record.agent === agent) &&
      (source === ALL || record.source === source),
  )
}

/** ข้อมูลรายชั่วโมงของช่วงล่าสุด ใช้สร้างรายการสายในหน้า Analysis */
export const getRecords = (agent: string, days: number) => select({ agent, source: ALL }, END - days * DAY, END)

const sum = (records: CallRecord[], pick: (record: CallRecord) => number) =>
  records.reduce((result, record) => result + pick(record), 0)

/** periodsAgo = 1 คือช่วงก่อนหน้าที่ยาวเท่ากัน */
export function summarize(filter: Filter, days: number, periodsAgo = 0): Summary {
  const end = END - periodsAgo * days * DAY
  const records = select(filter, end - days * DAY, end)
  const total = sum(records, (r) => r.total)
  const success = sum(records, (r) => r.success)
  const waiting = sum(records, (r) => r.waiting)
  const analysisFailed = sum(records, (r) => r.analysisFailed)
  return {
    total,
    success,
    failed: total - success,
    seconds: sum(records, (r) => r.seconds),
    bySource: SOURCES.map((source) => sum(records, (r) => (r.source === source ? r.total : 0))),
    analysis: { done: total - waiting - analysisFailed, waiting, failed: analysisFailed },
  }
}

const formatDate = (time: number, options: Intl.DateTimeFormatOptions) =>
  new Date(time).toLocaleDateString('th-TH', { timeZone: 'UTC', ...options })
const formatDay = (time: number) => formatDate(time, { day: 'numeric', month: 'short' })

function getBuckets(days: number, granularity: Granularity) {
  const start = END - days * DAY
  const buckets: { start: number; end: number; label: string; tick: string }[] = []
  for (let time = start; time < END; ) {
    const date = new Date(time)
    let end = time + { hour: HOUR, day: DAY, week: 7 * DAY, month: 0 }[granularity]
    let label = formatDay(time)
    let tick = label
    if (granularity === 'hour') {
      if (date.getUTCHours() !== 0) tick = ''
      label += ` ${String(date.getUTCHours()).padStart(2, '0')}:00`
    }
    if (granularity === 'week') label += ` – ${formatDay(end - DAY)}`
    if (granularity === 'month') {
      end = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)
      label = formatDate(time, { month: 'long' })
      tick = formatDate(time, { month: 'short' })
    }
    buckets.push({ start: time, end, label, tick })
    time = end
  }
  return buckets
}

export function getSeries(filter: Filter, days: number, granularity: Granularity): Point[] {
  const records = select(filter, END - days * DAY, END)
  const buckets = getBuckets(days, granularity)
  const points = buckets.map(({ label, tick }) => ({ label, tick, total: 0, success: 0, failed: 0 }))
  let index = 0
  for (const record of records) {
    while (record.time >= buckets[index].end) index++
    points[index].total += record.total
    points[index].success += record.success
    points[index].failed += record.total - record.success
  }
  return points
}

export const formatDuration = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
