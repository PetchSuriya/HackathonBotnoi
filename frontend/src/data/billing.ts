// ข้อมูลจำลองของหน้าแพ็กเกจและเครดิต
import { CREDIT_LEFT } from './dashboard'

/** เครดิตทั้งหมดในตัวอย่างนี้มาจากการเติมเงิน ยังไม่มีแพ็กเกจรายเดือน */
export const BALANCE = { total: CREDIT_LEFT, plan: 0, topUp: CREDIT_LEFT }

// TODO: ใส่อัตราจริง ค่านี้คำนวณย้อนจาก wireframe (5,000 เครดิต ≈ 16–27 นาที)
const CREDITS_PER_MINUTE = { most: 300, least: 185 }
const CALL_MINUTES = 3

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
  detail: string
  popular?: boolean
  contact?: boolean
}

// TODO: ใส่จำนวนนาทีและเครดิตจริงแทน [x]
export const OFFERS: Record<Billing, Offer[]> = {
  monthly: [
    { id: 'lite', name: 'Lite', price: '฿990 / เดือน', detail: '≈ [x] นาทีต่อเดือน' },
    { id: 'starter', name: 'Starter', price: '฿2,900 / เดือน', detail: '≈ [x] นาทีต่อเดือน' },
    { id: 'growth', name: 'Growth', price: '฿9,900 / เดือน', detail: '≈ [x] นาทีต่อเดือน', popular: true },
    { id: 'enterprise', name: 'Enterprise', price: '฿50,000', detail: '≈ [x] นาทีต่อเดือน', contact: true },
  ],
  // TODO: ยอดเติมเงินเป็นค่าสมมติ wireframe ยังไม่ได้กำหนด
  topup: [
    { id: 'topup-500', name: 'เติม 500 บาท', price: '฿500', detail: '≈ [x] เครดิต' },
    { id: 'topup-1000', name: 'เติม 1,000 บาท', price: '฿1,000', detail: '≈ [x] เครดิต' },
    { id: 'topup-3000', name: 'เติม 3,000 บาท', price: '฿3,000', detail: '≈ [x] เครดิต' },
    { id: 'topup-10000', name: 'เติม 10,000 บาท', price: '฿10,000', detail: '≈ [x] เครดิต' },
  ],
}

export const QUESTIONS = [
  {
    id: 'calls',
    label: 'โทรเดือนละกี่สาย',
    options: [
      { id: 'low', label: '< 100' },
      { id: 'mid', label: '100–1,000' },
      { id: 'high', label: '> 1,000' },
    ],
  },
  {
    id: 'frequency',
    label: 'ใช้ทุกเดือนไหม',
    options: [
      { id: 'monthly', label: 'ทุกเดือน' },
      { id: 'sometimes', label: 'บางครั้ง' },
    ],
  },
  {
    id: 'team',
    label: 'มีทีมกี่คน',
    options: [
      { id: 'low', label: '1–3' },
      { id: 'mid', label: '4–20' },
      { id: 'high', label: 'มากกว่า' },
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
    return { billing: 'monthly', offerId: 'enterprise', name: 'Enterprise', reason: 'โทรเยอะและทีมใหญ่ ทีมขายช่วยจัดแพ็กเกจให้พอดีได้' }
  if (frequency === 'sometimes')
    return { billing: 'topup', name: 'เติมเงิน (Top-up)', reason: 'ไม่ได้ใช้ทุกเดือน จ่ายเฉพาะตอนที่ใช้คุ้มกว่า' }
  if (calls === 'high' || team === 'high')
    return { billing: 'monthly', offerId: 'growth', name: 'Growth', reason: 'รองรับสายจำนวนมากหรือทีมที่กำลังโต' }
  if (calls === 'mid' || team === 'mid')
    return { billing: 'monthly', offerId: 'starter', name: 'Starter', reason: 'พอดีกับทีมเล็กที่โทรสม่ำเสมอ' }
  return { billing: 'monthly', offerId: 'lite', name: 'Lite', reason: 'เริ่มต้นเล็ก ๆ ด้วยค่าใช้จ่ายต่ำสุด' }
}

// ยอดรวมพอกับค่าใช้จ่ายในหน้า Dashboard ช่วงเดียวกัน
export const PAYMENTS = [
  { id: 1, date: '26 พ.ย. 2569', item: 'เติมเงิน', amount: '฿500' },
  { id: 2, date: '12 ต.ค. 2569', item: 'เติมเงิน', amount: '฿3,000' },
  { id: 3, date: '29 ส.ค. 2569', item: 'เติมเงิน', amount: '฿3,000' },
]
