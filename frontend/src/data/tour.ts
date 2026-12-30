// ทัวร์ที่ชี้ปุ่มจริงทีละจุด ข้ามหน้าได้ ลำดับขั้นมาจาก guide.ts
import { INITIAL_SETS, loadSets } from './knowledge'
import { GUIDE_STEPS, findFinishedSteps, getStepHref, loadMarked } from './guide'
import type { GuideStepId } from './guide'
import { t } from '../i18n'

export type Side = 'top' | 'right' | 'bottom' | 'left'

export interface TourStop {
  step: GuideStepId
  page: string
  /** ค่า data-tour ของสิ่งที่ชี้ */
  target: string
  text: string
  /** ชื่อปุ่มที่ต้องมองหา */
  button?: string
  /** ลองวางกล่องข้อความตามลำดับนี้ ไม่ให้บังสิ่งที่ต้องกดต่อ */
  sides?: Side[]
  /** จุดนี้อยู่ในหน้าต่างที่ต้องกดปุ่มไหนเปิดก่อน ปิดหน้าต่างไปแล้วจะกลับไปชี้ปุ่มนั้น */
  opener?: string
  /** ผู้ใช้ต้องทำเอง แล้วทัวร์ไปต่อให้ ไม่ใส่คือมีปุ่มถัดไป */
  done?: () => boolean
  /** ทำจุดนี้แล้วจบขั้น */
  finishes?: boolean
}

const findTarget = (name: string) => document.querySelector<HTMLElement>(`[data-tour="${name}"]`)

/** หาเฉพาะที่มองเห็นและกดได้ */
export function findVisibleTarget(name: string) {
  const element = findTarget(name)
  return element?.checkVisibility() && !element.closest('[inert]') ? element : null
}

const isStepDone = (id: GuideStepId) => findFinishedSteps().includes(id) || loadMarked().includes(id)
const isOn = (page: string) => window.location.pathname === page

const BESIDE_DIALOG: Side[] = ['right', 'top', 'bottom']
const sampleSets = new Set(INITIAL_SETS.map((set) => set.id))
const sampleFiles = new Set(INITIAL_SETS.flatMap((set) => set.files.map((file) => file.id)))

export const TOUR_STOPS: TourStop[] = [
  { step: 'create', page: '/agents.html', target: 'create-agent', text: t('เริ่มตรงนี้เลย กดปุ่มนี้เพื่อสร้าง Agent'), done: () => Boolean(findVisibleTarget('agent-ways')) },
  { step: 'create', page: '/agents.html', target: 'agent-ways', opener: 'create-agent', sides: BESIDE_DIALOG, text: t('เลือกวิธีเริ่ม ถ้ายังไม่แน่ใจ ใช้'), button: t('เริ่มจาก template') },
  { step: 'create', page: '/agents.html', target: 'agent-name', opener: 'create-agent', sides: BESIDE_DIALOG, text: t('ตั้งชื่อให้ Agent แล้วกด'), button: t('ถัดไป'), done: () => isOn('/agent.html'), finishes: true },

  { step: 'publish', page: '/agent.html', target: 'agent-greeting', text: t('ประโยคแรกที่ลูกค้าจะได้ยิน แก้ให้เข้ากับธุรกิจของคุณ') },
  { step: 'publish', page: '/agent.html', target: 'agent-prompt', sides: ['top', 'bottom'], text: t('บอกหน้าที่และกติกาของ Agent เขียนเหมือนสั่งงานพนักงานใหม่') },
  { step: 'publish', page: '/agent.html', target: 'agent-voice', text: t('เลือกเสียงและภาษาที่ Agent ใช้คุย') },
  { step: 'publish', page: '/agent.html', target: 'agent-publish', sides: ['top', 'left'], text: t('พร้อมแล้วกดปุ่มนี้ Agent จะรับสายได้'), button: t('เผยแพร่'), done: () => isStepDone('publish'), finishes: true },

  { step: 'teach', page: '/knowledge.html', target: 'new-set', text: t('สร้างชุดเก็บเอกสารก่อน กดปุ่มนี้'), done: () => Boolean(findVisibleTarget('set-name')) },
  { step: 'teach', page: '/knowledge.html', target: 'set-name', opener: 'new-set', sides: BESIDE_DIALOG, text: t('ตั้งชื่อชุด เช่น ราคาสินค้า แล้วกด'), button: t('สร้าง'), done: () => loadSets().some((set) => !sampleSets.has(set.id)) },
  { step: 'teach', page: '/knowledge.html', target: 'feed-file', sides: ['right', 'top', 'bottom'], text: t('กดเลือกเอกสารของคุณ Agent จะอ่านแล้วใช้ตอบลูกค้า'), done: () => loadSets().some((set) => set.files.some((file) => !sampleFiles.has(file.id))) },
  { step: 'teach', page: '/knowledge.html', target: 'bind-agent', sides: ['top', 'left'], text: t('กดเลือกว่าให้ Agent ตัวไหนใช้เอกสารชุดนี้'), done: () => Boolean(findVisibleTarget('bind-list')) },
  { step: 'teach', page: '/knowledge.html', target: 'bind-list', opener: 'bind-agent', sides: BESIDE_DIALOG, text: t('ติ๊ก Agent ที่ต้องการ แล้วกด'), button: t('บันทึก'), done: () => isStepDone('teach'), finishes: true },

  { step: 'number', page: '/telephony.html', target: 'number-free', sides: ['top', 'bottom'], text: t('เลือกเบอร์ที่ว่าง ลูกค้าจะโทรเข้าเบอร์นี้') },
  { step: 'number', page: '/telephony.html', target: 'number-agent', sides: ['top', 'bottom'], text: t('เลือก Agent ที่จะรับสายเบอร์นี้') },
  { step: 'number', page: '/telephony.html', target: 'number-outbound', sides: ['top', 'bottom'], text: t('ถ้าอยากให้โทรหาลูกค้าด้วย เปิดตรงนี้') },
  { step: 'number', page: '/telephony.html', target: 'number-start', sides: ['top', 'left'], text: t('กดปุ่มนี้ เบอร์จะพร้อมรับสายทันที'), done: () => isStepDone('number'), finishes: true },

  { step: 'call', page: '/outbound.html', target: 'call-agent', text: t('เลือก Agent ที่จะให้โทร') },
  { step: 'call', page: '/outbound.html', target: 'call-phone', sides: ['left', 'top'], text: t('ใส่เบอร์ของคุณเอง จะได้ลองฟังก่อนลูกค้า') },
  { step: 'call', page: '/outbound.html', target: 'call-start', sides: ['left', 'top'], text: t('กดปุ่มนี้เพื่อโทรสายแรก'), done: () => Boolean(findVisibleTarget('call-end')) || isStepDone('call') },
  { step: 'call', page: '/outbound.html', target: 'call-end', opener: 'call-start', sides: ['left', 'top'], text: t('Agent กำลังโทร ฟังจนจบ หรือกดวางสายได้เลย'), done: () => isStepDone('call'), finishes: true },
]

export interface TourState {
  index: number
  /** ขั้นที่ทำไว้ก่อนเริ่ม ถ้าขอดูซ้ำต้องกดถัดไปเอง ไม่ข้ามให้ */
  known: GuideStepId[]
}

const TOUR_KEY = 'botnoi-tour'
const SEEN_KEY = 'botnoi-tour-seen'

export function loadTour(): TourState | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(TOUR_KEY) ?? 'null') as TourState | null
    return saved && saved.index <= TOUR_STOPS.length ? saved : null
  } catch {
    return null
  }
}

export function saveTour(tour: TourState | null) {
  try {
    if (tour) sessionStorage.setItem(TOUR_KEY, JSON.stringify(tour))
    else sessionStorage.removeItem(TOUR_KEY)
  } catch {
    // เบราว์เซอร์ปิดการเก็บข้อมูล ทัวร์จะจบเมื่อเปลี่ยนหน้า
  }
}

/** ชวนครั้งเดียวต่อเครื่อง */
export function shouldInvite() {
  try {
    return isOn('/dashboard.html') && localStorage.getItem(SEEN_KEY) !== '1' && !GUIDE_STEPS.every((step) => isStepDone(step.id))
  } catch {
    return false
  }
}

export function stopInviting() {
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    // จำไม่ได้ จะชวนอีกครั้งเมื่อเปิดหน้าใหม่
  }
}

export const findNextStep = () => GUIDE_STEPS.find((step) => !isStepDone(step.id))?.id

/** ไปหน้าของขั้นนั้น แล้วเริ่มชี้จากจุดแรก */
export function startTour(id: GuideStepId = findNextStep() ?? GUIDE_STEPS[0].id) {
  const step = GUIDE_STEPS.find((item) => item.id === id) ?? GUIDE_STEPS[0]
  stopInviting()
  saveTour({ index: TOUR_STOPS.findIndex((stop) => stop.step === id), known: GUIDE_STEPS.map((item) => item.id).filter(isStepDone) })
  window.location.assign(getStepHref(step))
}

/** จบขั้นแล้วข้ามขั้นที่ทำไว้แล้ว เกินจุดสุดท้ายคือจบทัวร์ */
export function getNextIndex(index: number) {
  const next = index + 1
  if (TOUR_STOPS[next]?.step === TOUR_STOPS[index].step) return next
  const found = TOUR_STOPS.findIndex((stop, i) => i >= next && !isStepDone(stop.step))
  return found < 0 ? TOUR_STOPS.length : found
}
