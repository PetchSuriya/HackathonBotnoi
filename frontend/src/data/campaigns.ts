// ข้อมูลจำลองของแคมเปญโทรออก
// TODO: เปลี่ยนให้สร้าง สั่งโทร และติดตามผลผ่าน API จริง
import { creditMinutes } from './billing'
import { AGENTS, BAHT_PER_MINUTE, CREDIT_LEFT, noise } from './dashboard'
import { parsePhone } from './outbound'
import { createStore } from './storage'
import { LOCALE, t } from '../i18n'

export interface Contact {
  phone: string
  name: string
}

export type StartMode = 'now' | 'date' | 'weekly'
export type CampaignStatus = 'draft' | 'scheduled' | 'running' | 'paused' | 'done'

export interface CampaignSettings {
  name: string
  agent: string
  callerNumber: string
  contacts: Contact[]
  /** ยืนยันแล้วว่าคนในรายชื่อยินยอมให้โทร */
  consent: boolean
  start: StartMode
  date: string
  weekdays: string[]
  from: string
  until: string
  /** ว่างคือไม่จำกัดงบ */
  budget: string
  callSeconds: string
  retries: string
  retryMinutes: string
  skipVoicemail: boolean
}

export interface Campaign extends CampaignSettings {
  id: string
  status: CampaignStatus
  called: number
  answered: number
}

export const STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: t('แบบร่าง'),
  scheduled: t('ตั้งเวลาไว้'),
  running: t('กำลังโทร'),
  paused: t('หยุดชั่วคราว'),
  done: t('เสร็จแล้ว'),
}

export const STEPS = [t('ข้อมูลหลัก'), t('รายชื่อ'), t('เวลาและงบ'), t('ตรวจสอบ')]

export const START_MODES: { id: StartMode; label: string }[] = [
  { id: 'now', label: t('เริ่มทันที') },
  { id: 'date', label: t('ตั้งวันเริ่ม') },
  { id: 'weekly', label: t('ทำซ้ำรายสัปดาห์') },
]
export const WEEKDAYS = [t('จ.'), t('อ.'), t('พ.'), t('พฤ.'), t('ศ.'), t('ส.'), t('อา.')]

/** 08:00–20:00 ทุกครึ่งชั่วโมง */
export const CALL_TIMES = Array.from({ length: 25 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

/** วันนี้ของข้อมูลจำลอง */
export const TODAY = '2026-11-30'

export const EMPTY_SETTINGS: CampaignSettings = {
  name: '',
  agent: '',
  callerNumber: '',
  contacts: [],
  consent: false,
  start: 'now',
  date: '',
  weekdays: [],
  from: '09:00',
  until: '18:00',
  budget: '',
  callSeconds: '100',
  retries: '2',
  retryMinutes: '60',
  skipVoicemail: true,
}

/* ---------- รายชื่อ ---------- */

export const CONTACT_FILE_TYPES = ['.csv', '.txt']
const MAX_CONTACT_FILE = 5 * 1024 * 1024

export const SAMPLE_CONTACTS = t`เบอร์โทร,ชื่อ\n081-000-0101,คุณเอ\n082-000-0102,คุณบี\n083-000-0103,คุณซี\n084-000-0104,คุณดี\n085-000-0105,คุณอี\n086-000-0106,คุณเอฟ\n081-000-0101,คุณเอ\n08-123,เบอร์ไม่ครบ`

export interface ContactCheck {
  contacts: Contact[]
  duplicates: number
  invalid: { row: number; text: string }[]
}

/** แยกช่องด้วย , ; หรือ Tab โดยไม่ตัดข้อความที่อยู่ในเครื่องหมายคำพูด */
const splitCells = (line: string) =>
  (line.match(/("([^"]|"")*"|[^,;\t])+|(?<=^|[,;\t])(?=[,;\t]|$)/g) ?? []).map((cell) => cell.trim().replace(/^"|"$/g, '').replaceAll('""', '"').trim())

/** Excel มักตัด 0 หน้าเบอร์มือถือทิ้ง จึงเติมคืนให้ */
const readPhone = (cell: string) => parsePhone(/^[689]\d{8}$/.test(cell) ? `0${cell}` : cell)

export function readContacts(text: string): ContactCheck {
  const found = new Map<string, Contact>()
  const invalid: ContactCheck['invalid'] = []
  let duplicates = 0
  text
    .replace(/^\uFEFF/, '')
    .split(/\r\n|\r|\n/)
    .forEach((line, index) => {
      if (!line.trim()) return
      const cells = splitCells(line)
      const column = cells.findIndex((cell) => readPhone(cell))
      if (column < 0) {
        // แถวแรกที่ไม่มีตัวเลขเลยคือหัวตาราง
        if (index > 0 || /\d/.test(line)) invalid.push({ row: index + 1, text: line.trim().slice(0, 40) })
        return
      }
      const phone = readPhone(cells[column])
      if (found.has(phone)) duplicates++
      else found.set(phone, { phone, name: cells.find((cell, i) => i !== column && cell) ?? '' })
    })
  return { contacts: [...found.values()], duplicates, invalid }
}

/** คืนข้อความในไฟล์ หรือ error ที่บอกวิธีแก้ */
export async function readContactFile(file: File): Promise<{ text: string } | { error: string }> {
  const name = file.name.toLowerCase()
  if (/\.xlsx?$/.test(name)) return { error: t('ตัวอย่างนี้ยังอ่านไฟล์ Excel ไม่ได้ ใน Excel ให้เลือก “บันทึกเป็น” แล้วเลือก CSV') }
  if (!CONTACT_FILE_TYPES.some((type) => name.endsWith(type))) return { error: t('ใช้ได้เฉพาะไฟล์ CSV หรือ TXT') }
  if (file.size > MAX_CONTACT_FILE) return { error: t('ไฟล์ใหญ่เกิน 5 MB กรุณาแบ่งเป็นหลายไฟล์') }
  const bytes = await file.arrayBuffer()
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  } catch {
    // CSV ภาษาไทยจาก Excel รุ่นเก่า
    return { text: new TextDecoder('windows-874').decode(bytes) }
  }
}

/* ---------- ประมาณการ ---------- */

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const isCallSeconds = (value: string) => /^\d+$/.test(value) && Number(value) >= 10 && Number(value) <= 900
const isBudget = (value: string) => value === '' || (/^\d+$/.test(value) && Number(value) > 0)

const callCost = (settings: CampaignSettings) => (Number(settings.callSeconds) / 60) * BAHT_PER_MINUTE

/** จำนวนคนที่โทรได้ก่อนครบงบ */
export function getCallLimit(settings: CampaignSettings) {
  if (!settings.budget) return settings.contacts.length
  return Math.min(settings.contacts.length, Math.floor(Number(settings.budget) / callCost(settings)))
}

function formatMinutes(minutes: number) {
  const total = Math.max(1, Math.ceil(minutes))
  const hours = Math.floor(total / 60)
  const rest = total % 60
  return [hours && t`${hours} ชม.`, rest && t`${rest} นาที`].filter(Boolean).join(' ')
}

export interface CampaignEstimate {
  calls: number
  minutes: number
  cost: number
  /** เวลาที่คาดว่าจะโทรครบ เพราะโทรได้ทีละสาย */
  finish: string
  credit: 'enough' | 'maybe' | 'short'
  /** จำนวนคนที่เครดิตที่เหลือโทรได้ */
  affordable: string
}

/** null เมื่อยังไม่มีรายชื่อหรือค่าที่กรอกยังคำนวณไม่ได้ */
export function estimateCampaign(settings: CampaignSettings): CampaignEstimate | null {
  if (!settings.contacts.length || !isCallSeconds(settings.callSeconds) || !isBudget(settings.budget)) return null
  const calls = getCallLimit(settings)
  const perCall = Number(settings.callSeconds) / 60
  const minutes = calls * perCall
  const perDay = minutesOf(settings.until) - minutesOf(settings.from)
  const { low, high } = creditMinutes(CREDIT_LEFT)
  return {
    calls,
    minutes,
    cost: calls * callCost(settings),
    finish: perDay > 0 && minutes > perDay ? t`${Math.ceil(minutes / perDay)} วัน` : formatMinutes(minutes),
    credit: minutes <= low ? 'enough' : minutes <= high ? 'maybe' : 'short',
    affordable: `${Math.floor(low / perCall)}–${Math.floor(high / perCall)}`,
  }
}

/* ---------- ตรวจความพร้อม ---------- */

export interface Issue {
  /** ลำดับขั้นที่ต้องกลับไปแก้ */
  step: number
  field: string
  text: string
  link?: { label: string; href: string }
}

export function getIssues(settings: CampaignSettings, outboundNumbers: string[]): Issue[] {
  const issues: Issue[] = []
  if (!settings.name.trim()) issues.push({ step: 0, field: 'name', text: t('ยังไม่ได้ตั้งชื่อแคมเปญ') })
  if (!settings.agent) issues.push({ step: 0, field: 'agent', text: t('ยังไม่ได้เลือก Agent') })
  if (!outboundNumbers.length)
    issues.push({ step: 0, field: 'callerNumber', text: t('ยังไม่มีเบอร์ที่เปิดโทรออก'), link: { label: t('ไปตั้งค่าเบอร์ →'), href: '/telephony.html' } })
  else if (!outboundNumbers.includes(settings.callerNumber)) issues.push({ step: 0, field: 'callerNumber', text: t('ยังไม่ได้เลือกเบอร์ที่ใช้โทร') })

  if (!settings.contacts.length) issues.push({ step: 1, field: 'contacts', text: t('ยังไม่มีรายชื่อ') })
  else if (!settings.consent) issues.push({ step: 1, field: 'consent', text: t('ยังไม่ได้ยืนยันว่าทุกคนยินยอมให้โทร') })

  if (settings.start === 'date' && (!settings.date || settings.date < TODAY))
    issues.push({ step: 2, field: 'date', text: settings.date ? t('วันเริ่มผ่านไปแล้ว') : t('ยังไม่ได้เลือกวันเริ่ม') })
  if (settings.start === 'weekly' && !settings.weekdays.length) issues.push({ step: 2, field: 'weekdays', text: t('ยังไม่ได้เลือกวันที่โทรซ้ำ') })
  if (settings.until <= settings.from) issues.push({ step: 2, field: 'until', text: t('เวลาหยุดโทรต้องอยู่หลังเวลาเริ่มโทร') })
  if (!isCallSeconds(settings.callSeconds)) issues.push({ step: 2, field: 'callSeconds', text: t('เวลาคุยเฉลี่ยต้องเป็น 10–900 วินาที') })
  if (!isBudget(settings.budget)) issues.push({ step: 2, field: 'budget', text: t('งบต้องเป็นจำนวนเต็มมากกว่า 0 หรือเว้นว่างไว้') })

  const estimate = estimateCampaign(settings)
  if (estimate?.calls === 0) issues.push({ step: 2, field: 'budget', text: t('งบที่ตั้งไว้ไม่พอโทรแม้แต่สายเดียว') })
  if (estimate?.credit === 'short')
    issues.push({
      step: 2,
      field: 'credit',
      text: t`เครดิตไม่พอ โทรได้ราว ${estimate.affordable} คน จาก ${estimate.calls.toLocaleString()} คน`,
      link: { label: t('ไปเติมเครดิต →'), href: '/billing.html' },
    })
  return issues
}

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export function describeSchedule({ start, date, weekdays, from, until }: CampaignSettings) {
  const day =
    start === 'now'
      ? t('เริ่มทันที')
      : start === 'date'
        ? date
          ? t`เริ่ม ${formatDate(date)}`
          : t('ยังไม่ได้เลือกวันเริ่ม')
        : weekdays.length
          ? t`ทุก ${WEEKDAYS.filter((item) => weekdays.includes(item)).join(' ')}`
          : t('ยังไม่ได้เลือกวัน')
  return t`${day} · ${from}–${until} น.`
}

export const campaignName = ({ name }: CampaignSettings) => name.trim() || t('แคมเปญไม่มีชื่อ')

/* ---------- เก็บและจำลองการโทร ---------- */

const sampleContacts = (count: number): Contact[] =>
  Array.from({ length: count }, (_, i) => ({ phone: `08100002${String(i + 1).padStart(2, '0')}`, name: '' }))

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    ...EMPTY_SETTINGS,
    id: 'renewal',
    name: t('แจ้งต่ออายุสมาชิก ธ.ค.'),
    agent: AGENTS[0],
    callerNumber: '02-xxx-1188',
    contacts: [],
    status: 'draft',
    called: 0,
    answered: 0,
  },
  {
    ...EMPTY_SETTINGS,
    id: 'confirm',
    name: t('ยืนยันนัดหมาย ปลาย พ.ย.'),
    agent: AGENTS[0],
    callerNumber: '02-xxx-1188',
    contacts: sampleContacts(12),
    consent: true,
    start: 'date',
    date: '2026-11-27',
    status: 'done',
    called: 12,
    answered: 9,
  },
]

export const { load: loadCampaigns, save: saveCampaigns } = createStore('botnoi-demo-campaigns', INITIAL_CAMPAIGNS)

/** โทรคนถัดไปหนึ่งคน */
export function callNext(campaign: Campaign): Campaign {
  const called = campaign.called + 1
  const answered = campaign.answered + (noise(called * 7) < 0.75 ? 1 : 0)
  return { ...campaign, called, answered, status: called >= getCallLimit(campaign) ? 'done' : 'running' }
}
