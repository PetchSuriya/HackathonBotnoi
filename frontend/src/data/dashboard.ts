// ข้อมูลจำลองทั้งหมดของหน้า Dashboard ฝั่ง Voice และตัวสร้างที่ฝั่ง Chat ใช้ร่วมกัน สุ่มแบบคงที่ ค่าเท่าเดิมทุกครั้งที่เปิด
// TODO: เปลี่ยน summarize / getSeries ให้ดึงจาก API จริง

const HOUR = 3_600_000
const DAY = 24 * HOUR
const END = Date.UTC(2026, 11, 1) // วันสุดท้ายของข้อมูลคือ 30 พ.ย. 2026
const HISTORY_DAYS = 366

/** ชั่วโมงที่มีข้อมูล 08:00–19:59 */
export const OPEN_HOURS = Array.from({ length: 12 }, (_, i) => i + 8)
export const WEEKDAYS = [
  { short: 'จ.', name: 'จันทร์' },
  { short: 'อ.', name: 'อังคาร' },
  { short: 'พ.', name: 'พุธ' },
  { short: 'พฤ.', name: 'พฤหัสบดี' },
  { short: 'ศ.', name: 'ศุกร์' },
  { short: 'ส.', name: 'เสาร์' },
  { short: 'อา.', name: 'อาทิตย์' },
]
export const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}:00`

export const ALL = 'ทั้งหมด'
export const AGENTS = ['น้องบอทน้อย', 'ฝ่ายขาย', 'บริการลูกค้า']
export const SOURCES = ['Outbound', 'Preview']
export const CREDIT_LEFT = 5000
// TODO: ใส่อัตราค่าโทรจริง
export const BAHT_PER_MINUTE = 1.5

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
  seconds: number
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
  /** นาทีที่เริ่มของแต่ละสายในชั่วโมงนั้น */
  minutes: number[]
}

export function noise(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

interface ActivityConfig {
  agents: string[]
  sources: string[]
  /** ตัวตั้งต้นของการสุ่ม เปลี่ยนแล้วตัวเลขทั้งชุดจะเปลี่ยน */
  seed: number
  /** จำนวนเฉลี่ยต่อชั่วโมง ของแต่ละ agent แยกตามแหล่ง */
  volumes: number[][]
  /** อัตราสำเร็จของแต่ละ agent */
  rates: number[]
  averageSeconds: number[]
  /** เวลาเฉลี่ยที่ลดลงเมื่อเวลาผ่านไป */
  secondsTrend: number
  /** เว้นช่วงไม่ให้แต่ละรายการซ้อนกัน 0 คือซ้อนกันได้ */
  longestMinutes: number
}

function createRecords({ agents, sources, seed: firstSeed, volumes, rates, averageSeconds: averages, secondsTrend, longestMinutes }: ActivityConfig) {
  const records: CallRecord[] = []
  let seed = firstSeed
  for (let hour = 0; hour < HISTORY_DAYS * 24; hour++) {
    const time = END - HISTORY_DAYS * DAY + hour * HOUR
    const date = new Date(time)
    const hourOfDay = date.getUTCHours()
    if (!OPEN_HOURS.includes(hourOfDay)) continue
    const weekday = date.getUTCDay()
    const dayWeight = weekday === 0 ? 0.35 : weekday === 6 ? 0.55 : 1
    const hourWeight = 0.45 + 0.55 * Math.abs(Math.sin(((hourOfDay - 7) / 13) * Math.PI * 2))
    const isLastWeek = hour >= (HISTORY_DAYS - 7) * 24
    const growth = 0.7 + (0.5 * hour) / (HISTORY_DAYS * 24)

    const hourRecords = agents.flatMap((agent, a) =>
      sources.map((source, s): CallRecord => {
        const volume = volumes[a][s] * dayWeight * hourWeight * growth
        const total = Math.floor(volume + noise(seed++))
        const rate = rates[a] + 0.08 * (growth - 0.7) * 2 + (isLastWeek ? 0.04 : 0)
        const averageSeconds = (averages[a] - secondsTrend * (growth - 0.7)) * (0.6 + 0.8 * noise(seed++))
        const record = { time, agent, source, total, success: 0, seconds: Math.round(total * averageSeconds), waiting: 0, analysisFailed: 0, minutes: [] as number[] }
        for (let i = 0; i < total; i++) {
          if (noise(seed++) < rate) record.success++
          const analysis = noise(seed++)
          if (analysis < 0.07) record.waiting++
          else if (analysis < 0.1) record.analysisFailed++
        }
        return record
      }),
    )
    // แบ่งชั่วโมงเป็นช่วงเท่า ๆ กันเพื่อไม่ให้แต่ละสายซ้อนกัน
    const order = hourRecords
      .flatMap((record) => Array.from({ length: record.total }, () => record))
      .map((record) => ({ record, position: noise(seed++) }))
      .sort((x, y) => x.position - y.position)
    const slot = 60 / order.length
    order.forEach(({ record }, i) => record.minutes.push(Math.floor(i * slot + noise(seed++) * (slot - longestMinutes))))
    records.push(...hourRecords)
  }
  return records
}

const sum = (records: CallRecord[], pick: (record: CallRecord) => number) =>
  records.reduce((result, record) => result + pick(record), 0)

const formatDate = (time: number, options: Intl.DateTimeFormatOptions) =>
  new Date(time).toLocaleDateString('th-TH', { timeZone: 'UTC', ...options })
const formatDay = (time: number) => formatDate(time, { day: 'numeric', month: 'short' })

function getBuckets(start: number, stop: number, granularity: Granularity) {
  const buckets: { start: number; end: number; label: string; tick: string }[] = []
  for (let time = start; time < stop; ) {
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

/** ข้อมูลทั้งชุดของฝั่ง Voice หรือ Chat พร้อมฟังก์ชันสรุป */
export function createActivity(config: ActivityConfig) {
  const records = createRecords(config)

  function select({ agent, source }: Filter, start: number, end: number) {
    return records.filter(
      (record) =>
        record.time >= start &&
        record.time < end &&
        (agent === ALL || record.agent === agent) &&
        (source === ALL || record.source === source),
    )
  }

  /** ข้อมูลรายชั่วโมงของช่วงล่าสุด ใช้สร้างรายการในหน้า Analysis */
  const getRecords = (agent: string, days: number) => select({ agent, source: ALL }, END - days * DAY, END)

  /** periodsAgo = 1 คือช่วงก่อนหน้าที่ยาวเท่ากัน */
  function summarize(filter: Filter, days: number, periodsAgo = 0): Summary {
    const end = END - periodsAgo * days * DAY
    const selected = select(filter, end - days * DAY, end)
    const total = sum(selected, (r) => r.total)
    const success = sum(selected, (r) => r.success)
    const waiting = sum(selected, (r) => r.waiting)
    const analysisFailed = sum(selected, (r) => r.analysisFailed)
    return {
      total,
      success,
      failed: total - success,
      seconds: sum(selected, (r) => r.seconds),
      bySource: config.sources.map((source) => sum(selected, (r) => (r.source === source ? r.total : 0))),
      analysis: { done: total - waiting - analysisFailed, waiting, failed: analysisFailed },
    }
  }

  /** periodsAgo = 1 คือช่วงก่อนหน้าที่ยาวเท่ากัน */
  function getSeries(filter: Filter, days: number, granularity: Granularity, periodsAgo = 0): Point[] {
    const stop = END - periodsAgo * days * DAY
    const start = stop - days * DAY
    const buckets = getBuckets(start, stop, granularity)
    const points = buckets.map(({ label, tick }) => ({ label, tick, total: 0, success: 0, failed: 0, seconds: 0 }))
    let index = 0
    for (const record of select(filter, start, stop)) {
      while (record.time >= buckets[index].end) index++
      points[index].total += record.total
      points[index].success += record.success
      points[index].failed += record.total - record.success
      points[index].seconds += record.seconds
    }
    return points
  }

  /** จำนวนตามวัน (แถว เริ่มวันจันทร์) และชั่วโมง (คอลัมน์ ตาม OPEN_HOURS) */
  function getHourCounts(filter: Filter, days: number) {
    const counts = WEEKDAYS.map(() => OPEN_HOURS.map(() => 0))
    for (const record of select(filter, END - days * DAY, END)) {
      const date = new Date(record.time)
      counts[(date.getUTCDay() + 6) % 7][date.getUTCHours() - OPEN_HOURS[0]] += record.total
    }
    return counts
  }

  return { getRecords, summarize, getSeries, getHourCounts }
}

export const voiceActivity = createActivity({
  agents: AGENTS,
  sources: SOURCES,
  seed: 39000, // ชุดที่สัปดาห์ล่าสุดดีกว่าช่วงก่อนเล็กน้อย
  volumes: [0.6, 0.44, 0.33].map((volume) => [1, 0.45].map((share) => volume * share)),
  rates: [0.78, 0.66, 0.72],
  averageSeconds: [128, 164, 146],
  secondsTrend: 24,
  longestMinutes: 6,
})
export const { getRecords, summarize } = voiceActivity

export const formatDuration = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
