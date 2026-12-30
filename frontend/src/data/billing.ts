// ข้อมูลจำลองของหน้าแพ็กเกจและเครดิต
import { CREDIT_LEFT } from './dashboard'
import { LOCALE, t } from '../i18n'

/** เครดิตทั้งหมดในตัวอย่างนี้มาจากการเติมเงิน ยังไม่มีแพ็กเกจรายเดือน */
export const BALANCE = { total: CREDIT_LEFT, plan: 0, topUp: CREDIT_LEFT }

// TODO: ใส่อัตราจริง ค่านี้คำนวณย้อนจาก wireframe (5,000 เครดิต ≈ 16–27 นาที)
const CREDITS_PER_MINUTE = { most: 300, least: 185 }
const CALL_MINUTES = 3
// TODO: ยืนยันอัตราเติมเงิน ค่านี้คำนวณจากหน้าจริง (5,000 เครดิต ≈ ฿166.67)
const CREDITS_PER_BAHT = 30

/** มูลค่าเครดิตเป็นบาท ตามราคาเติมเงิน */
export const creditValue = (credits: number) => (credits / CREDITS_PER_BAHT).toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** นาทีที่โทรได้ ช่วงต่ำ–สูงขึ้นกับโมเดลเสียง */
export const creditMinutes = (credits: number) => ({
  low: Math.floor(credits / CREDITS_PER_MINUTE.most),
  high: Math.floor(credits / CREDITS_PER_MINUTE.least),
})

/** แปลงเครดิตเป็นนาทีและจำนวนสาย */
export function estimate(credits: number) {
  const { low, high } = creditMinutes(credits)
  return {
    minutes: `${low.toLocaleString()}–${high.toLocaleString()}`,
    calls: `${Math.floor(low / CALL_MINUTES).toLocaleString()}–${Math.floor(high / CALL_MINUTES).toLocaleString()}`,
    callMinutes: CALL_MINUTES,
  }
}

export type Billing = 'monthly' | 'topup'

export interface Offer {
  id: string
  name: string
  price: string
  /** ต่อท้ายราคา เช่น / เดือน */
  period?: string
  detail: string
  /** จำนวนเครดิตที่ได้ มีเฉพาะการเติมเงิน */
  credits?: number
  popular?: boolean
  contact?: boolean
}

const createTopUp = (baht: number): Offer => {
  const credits = baht * CREDITS_PER_BAHT
  return {
    id: `topup-${baht}`,
    name: t`เติม ${baht.toLocaleString()} บาท`,
    price: `฿${baht.toLocaleString()}`,
    credits,
    detail: t`${credits.toLocaleString()} เครดิต ≈ ${estimate(credits).minutes} นาที`,
  }
}

// TODO: ใส่จำนวนเครดิตของแพ็กเกจรายเดือน
export const OFFERS: Record<Billing, Offer[]> = {
  monthly: [
    { id: 'lite', name: 'Lite', price: '฿990', period: t('/ เดือน'), detail: t('ก้าวแรกของทีมเล็ก') },
    { id: 'starter', name: 'Starter', price: '฿2,900', period: t('/ เดือน'), detail: t('ธุรกิจ SME ที่เริ่มทำแคมเปญ') },
    { id: 'growth', name: 'Growth', price: '฿9,900', period: t('/ เดือน'), detail: t('ขยายแคมเปญให้ใหญ่ขึ้น'), popular: true },
    { id: 'enterprise', name: 'Enterprise', price: '฿50,000', detail: t('ให้ทีมขายจัดแพ็กเกจให้พอดี'), contact: true },
  ],
  // TODO: ยอดเติมเงินเป็นค่าสมมติ wireframe ยังไม่ได้กำหนด
  topup: [500, 1000, 3000, 10000].map(createTopUp),
}

export const QUESTIONS = [
  {
    id: 'calls',
    label: t('โทรเดือนละกี่สาย'),
    options: [
      { id: 'low', label: '< 100' },
      { id: 'mid', label: '100–1,000' },
      { id: 'high', label: '> 1,000' },
    ],
  },
  {
    id: 'frequency',
    label: t('ใช้ทุกเดือนไหม'),
    options: [
      { id: 'monthly', label: t('ทุกเดือน') },
      { id: 'sometimes', label: t('บางครั้ง') },
    ],
  },
  {
    id: 'team',
    label: t('มีทีมกี่คน'),
    options: [
      { id: 'low', label: '1–3' },
      { id: 'mid', label: '4–20' },
      { id: 'high', label: t('มากกว่า') },
    ],
  },
] as const

export type Answers = Partial<Record<(typeof QUESTIONS)[number]['id'], string>>

export interface Recommendation {
  billing: Billing
  /** ไม่มีเมื่อแนะนำให้เติมเงินโดยไม่เจาะจงยอด */
  offerId?: string
  name: string
  reason: string
}

// TODO: เกณฑ์แนะนำเป็นค่าสมมติ ต้องให้ทีมขายยืนยัน
export function recommend({ calls, frequency, team }: Answers): Recommendation | null {
  if (!calls || !frequency || !team) return null
  if (calls === 'high' && team === 'high')
    return { billing: 'monthly', offerId: 'enterprise', name: 'Enterprise', reason: t('โทรเยอะและทีมใหญ่ ทีมขายช่วยจัดแพ็กเกจให้พอดีได้') }
  if (frequency === 'sometimes')
    return { billing: 'topup', name: t('เติมเงิน (Top-up)'), reason: t('ไม่ได้ใช้ทุกเดือน จ่ายเฉพาะตอนที่ใช้คุ้มกว่า') }
  if (calls === 'high' || team === 'high')
    return { billing: 'monthly', offerId: 'growth', name: 'Growth', reason: t('รองรับสายจำนวนมากหรือทีมที่กำลังโต') }
  if (calls === 'mid' || team === 'mid')
    return { billing: 'monthly', offerId: 'starter', name: 'Starter', reason: t('พอดีกับทีมเล็กที่โทรสม่ำเสมอ') }
  return { billing: 'monthly', offerId: 'lite', name: 'Lite', reason: t('เริ่มต้นเล็ก ๆ ด้วยค่าใช้จ่ายต่ำสุด') }
}

// ยอดรวมพอกับค่าใช้จ่ายในหน้า Dashboard ช่วงเดียวกัน
export const PAYMENTS = [
  { id: 1, date: t('26 พ.ย. 2569'), item: t('เติมเงิน'), amount: '฿500' },
  { id: 2, date: t('12 ต.ค. 2569'), item: t('เติมเงิน'), amount: '฿3,000' },
  { id: 3, date: t('29 ส.ค. 2569'), item: t('เติมเงิน'), amount: '฿3,000' },
]
