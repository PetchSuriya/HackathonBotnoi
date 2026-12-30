// คู่มือเริ่มต้นใช้งานในหน้า Dashboard
// TODO: เมื่อใช้ API จริง ไม่ต้องเทียบกับข้อมูลตัวอย่าง ดูแค่ว่าองค์กรนี้มี Agent ความรู้ และเบอร์แล้วหรือยัง
import type { NavIconName } from '../components/Icons'
import { INITIAL_AGENTS, getAgentUrl, loadAgents } from './agents'
import { INITIAL_SETS, loadSets } from './knowledge'
import { createStore } from './storage'
import { INITIAL_NUMBERS, loadNumbers } from './telephony'
import { t } from '../i18n'

export type GuideStepId = 'create' | 'teach' | 'publish' | 'number' | 'call'

export interface GuideStep {
  id: GuideStepId
  icon: NavIconName
  title: string
  /** ทำไปทำไม */
  reason: string
  /** button คือชื่อปุ่มที่ต้องมองหา ใช้คีย์เดียวกับปุ่มจริง ชื่อจะได้ตรงกันทุกภาษา */
  actions: { text: string; button?: string }[]
  page: string
  href: string
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    id: 'create',
    icon: 'agents',
    title: t('สร้าง Agent'),
    reason: t('Agent คือพนักงาน AI ที่คุยกับลูกค้าแทนคุณ'),
    actions: [
      { text: t('ด้านบนของหน้า กดปุ่ม'), button: t('+ สร้าง Agent') },
      { text: t('เลือกวิธีเริ่ม ถ้ายังไม่แน่ใจ ใช้'), button: t('เริ่มจาก template') },
      { text: t('ตั้งชื่อให้ Agent แล้วกด'), button: t('ถัดไป') },
    ],
    page: 'Agents',
    href: '/agents.html',
  },
  {
    id: 'publish',
    icon: 'check',
    title: t('ตรวจแล้วเผยแพร่'),
    reason: t('Agent ที่ยังเป็นแบบร่างรับสายไม่ได้'),
    actions: [
      { text: t('อ่านคำทักทายและคำสั่ง แล้วแก้ให้ตรงกับธุรกิจของคุณ') },
      { text: t('เลือกเสียง ภาษา และความเร็วในการพูด') },
      { text: t('ด้านล่างของหน้า กดปุ่ม'), button: t('เผยแพร่') },
    ],
    page: 'Agents',
    href: '/agents.html',
  },
  {
    id: 'teach',
    icon: 'knowledge',
    title: t('เติมความรู้'),
    reason: t('Agent จะตอบจากเอกสารของคุณ ไม่เดาเอง'),
    actions: [
      { text: t('ตั้งชื่อชุดเอกสาร โดยกดปุ่ม'), button: t('+ สร้างชุดความรู้') },
      { text: t('ใส่เอกสาร เช่น ราคาหรือคำถามที่พบบ่อย ที่ปุ่ม'), button: t('ป้อนไฟล์') },
      { text: t('เลือก Agent ที่จะใช้เอกสารนี้ ที่ปุ่ม'), button: t('+ ผูก Agent') },
    ],
    page: 'Knowledge',
    href: '/knowledge.html',
  },
  {
    id: 'number',
    icon: 'phone',
    title: t('เลือกเบอร์โทร'),
    reason: t('ลูกค้าโทรเข้าเบอร์นี้ แล้ว Agent รับสายทันที'),
    actions: [
      { text: t('เลือกวิธีที่ง่ายที่สุด'), button: t('ใช้เบอร์ของ Botnoi') },
      { text: t('เลือกเบอร์ที่ว่าง และ Agent ที่จะรับสาย') },
      { text: t('ถ้าอยากให้โทรหาลูกค้าด้วย ให้เปิด'), button: t('ใช้เบอร์นี้โทรออก') },
    ],
    page: t('เบอร์โทรศัพท์'),
    href: '/telephony.html',
  },
  {
    id: 'call',
    icon: 'call',
    title: t('ลองโทรสายแรก'),
    reason: t('ฟังเหมือนที่ลูกค้าจะได้ยิน ก่อนเปิดใช้จริง'),
    actions: [
      { text: t('เลือก Agent ที่จะให้โทร') },
      { text: t('ใส่เบอร์ของคุณเอง แล้วกด'), button: t('เริ่มโทร') },
      { text: t('วางสายแล้ว กลับมาดูผลของทุกสายได้ที่หน้านี้') },
    ],
    page: t('โทรออก'),
    href: '/outbound.html',
  },
]

/** ขั้นที่ผู้ใช้กดว่าทำแล้ว หรือระบบบันทึกให้ */
const { load: loadMarked, save: saveMarked } = createStore<GuideStepId[]>('botnoi-demo-guide', [])

export { loadMarked }

export function markStep(id: GuideStepId, done = true) {
  const others = loadMarked().filter((item) => item !== id)
  saveMarked(done ? [...others, id] : others)
}

const hasId = (items: { id: string }[], id: string) => items.some((item) => item.id === id)

/** ดูจากสิ่งที่ผู้ใช้ทำในหน้าอื่นแล้ว ไม่นับข้อมูลตัวอย่างที่มีมาให้ */
export function findFinishedSteps(): GuideStepId[] {
  const agents = loadAgents()
  const sampleFiles = INITIAL_SETS.flatMap((set) => set.files)
  const published = agents.filter(
    (agent) => agent.status === t('เผยแพร่แล้ว') && INITIAL_AGENTS.find((sample) => sample.id === agent.id)?.status !== t('เผยแพร่แล้ว'),
  )
  const finished: Record<GuideStepId, boolean> = {
    create: agents.some((agent) => !hasId(INITIAL_AGENTS, agent.id)),
    teach: loadSets().some((set) => set.agents.length > 0 && set.files.some((file) => !hasId(sampleFiles, file.id))),
    publish: published.length > 0,
    number: loadNumbers().some(
      (item) => !INITIAL_NUMBERS.some((sample) => sample.number === item.number) || published.some((agent) => agent.name === item.agent),
    ),
    call: false,
  }
  return GUIDE_STEPS.map((step) => step.id).filter((id) => finished[id])
}

/** ขั้นเผยแพร่พาไปที่แบบร่างที่เพิ่งสร้างเลย ไม่ต้องหาเอง ถ้าไม่มีใช้แบบร่างอื่นหรือ Agent ตัวล่าสุด */
export function getStepHref({ id, href }: GuideStep) {
  if (id !== 'publish') return href
  const agents = loadAgents()
  const drafts = agents.filter((agent) => agent.status === t('แบบร่าง'))
  const agent = drafts.findLast((item) => !hasId(INITIAL_AGENTS, item.id)) ?? drafts.at(-1) ?? agents.at(-1)
  return agent ? getAgentUrl(agent.id) : href
}

// จำไว้ในเครื่อง ปกติย่อไว้ให้เห็นตัวเลขของหน้า Dashboard ก่อน
const OPEN_KEY = 'botnoi-guide-open'

export function loadGuideOpen() {
  try {
    return localStorage.getItem(OPEN_KEY) === '1'
  } catch {
    return false
  }
}

export function saveGuideOpen(open: boolean) {
  try {
    localStorage.setItem(OPEN_KEY, open ? '1' : '0')
  } catch {
    // เบราว์เซอร์ปิดการเก็บข้อมูล ยังเปิดได้ แค่ไม่จำข้ามหน้า
  }
}
