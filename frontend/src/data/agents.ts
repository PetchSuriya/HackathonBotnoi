// ข้อมูลจำลองของหน้า Agents ชื่อและจำนวนสายตรงกับหน้า Dashboard
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import { loadCampaigns, saveCampaigns } from './campaigns'
import { AGENTS, ALL, summarize } from './dashboard'
import { loadSets, saveSets } from './knowledge'
import { createStore } from './storage'
import { loadNumbers, saveNumbers } from './telephony'
import { loadTools, saveTools } from './tools'

interface AgentFields {
  name: string
  description: string
  greeting: string
  prompt: string
  voice: string
  speed: string
  language: string
}

export interface Agent extends AgentFields {
  id: string
  status: 'เผยแพร่แล้ว' | 'แบบร่าง'
  /** แบบร่างยังไม่มีสาย */
  callsToday: number | null
  edited: string
}

/** ค่าในหน้าแก้ไข รวม id ของ Tool และชุดความรู้ที่ผูกไว้ */
export interface AgentValues extends AgentFields {
  tools: string[]
  sets: string[]
}

export const LANGUAGES = ['ไทย', 'อังกฤษ', 'ไทยและอังกฤษ']
export const SPEEDS = ['ช้า', 'ปกติ', 'เร็ว']
// TODO: ใส่รายชื่อเสียงจริงของ BOTNOI
export const VOICES = ['ผู้หญิง · สดใส', 'ผู้หญิง · นุ่มนวล', 'ผู้ชาย · สุขุม', 'ผู้ชาย · เป็นกันเอง']
export const MAX_PROMPT = 4000

export const START_OPTIONS = [
  { id: 'chat', title: 'คุยเพื่อสร้าง (แนะนำ)', detail: 'เล่าว่าอยากให้ทำอะไร แล้วระบบสร้างให้' },
  { id: 'template', title: 'เริ่มจาก template', detail: 'บริการลูกค้า · นัดหมาย · ขาย · เก็บข้อมูล' },
  { id: 'manual', title: 'สร้างเอง', detail: 'ตั้งค่าทุกอย่างเอง' },
]

export type StartText = Pick<Agent, 'greeting' | 'prompt'>

const writePrompt = (duty: string, rules: string[]) => `หน้าที่: ${duty}\n\nกติกา\n${rules.map((rule) => `- ${rule}`).join('\n')}`
const CLOSING_RULE = 'ตอบสั้น ครั้งละไม่เกิน 2 ประโยค'

const TEMPLATE_TEXTS: Record<string, StartText> = {
  บริการลูกค้า: {
    greeting: 'สวัสดีค่ะ ฝ่ายบริการลูกค้า ยินดีให้บริการค่ะ มีอะไรให้ช่วยไหมคะ',
    prompt: writePrompt('รับสายลูกค้า ตอบคำถาม และรับเรื่องที่ต้องให้ทีมงานช่วยต่อ', [
      'ถามเลขออร์เดอร์ก่อนตอบเรื่องสถานะพัสดุ',
      'ถ้าไม่มีข้อมูล ให้บอกตรง ๆ แล้วขอเบอร์ติดต่อกลับ',
      CLOSING_RULE,
    ]),
  },
  นัดหมาย: {
    greeting: 'สวัสดีค่ะ โทรมาเรื่องนัดหมายค่ะ สะดวกคุยสักครู่ไหมคะ',
    prompt: writePrompt('นัดหมาย ยืนยัน หรือเลื่อนวันนัดกับลูกค้า', [
      'ทวนวันและเวลาให้ลูกค้ายืนยันก่อนบันทึก',
      'ถ้าลูกค้าไม่สะดวก ให้เสนอเวลาใหม่ 2 ตัวเลือก',
      CLOSING_RULE,
    ]),
  },
  ขาย: {
    greeting: 'สวัสดีค่ะ ฝ่ายขายค่ะ สนใจสินค้าหรือแพ็กเกจไหนอยู่คะ',
    prompt: writePrompt('แนะนำสินค้าให้ตรงกับความต้องการ และติดตามใบเสนอราคา', [
      'ถามการใช้งานและงบก่อนแนะนำ',
      'บอกเฉพาะราคาที่มีในเอกสาร ห้ามเดาราคา',
      CLOSING_RULE,
    ]),
  },
  เก็บข้อมูล: {
    greeting: 'สวัสดีค่ะ ขอสอบถามข้อมูลสั้น ๆ ประมาณ 2 นาทีได้ไหมคะ',
    prompt: writePrompt('เก็บข้อมูลจากผู้รับสายให้ครบ แล้วส่งต่อให้ทีมงาน', [
      'ถามทีละข้อ: ชื่อ เบอร์ติดต่อ และเวลาที่สะดวก',
      'ทวนข้อมูลทั้งหมดก่อนวางสาย',
      CLOSING_RULE,
    ]),
  },
}

export const TEMPLATES = Object.keys(TEMPLATE_TEXTS)
export const getTemplateText = (template: string) => TEMPLATE_TEXTS[template]

/** จำลองการร่างคำสั่งจากสิ่งที่ผู้ใช้เล่า */
export const draftFromDescription = (description: string): StartText => ({
  greeting: 'สวัสดีค่ะ มีอะไรให้ช่วยไหมคะ',
  prompt: description ? writePrompt(description, ['ถ้าไม่มีข้อมูล ให้บอกตรง ๆ แล้วขอเบอร์ติดต่อกลับ', CLOSING_RULE]) : '',
})

const DEFAULTS = { voice: VOICES[0], speed: 'ปกติ', language: 'ไทย' }
const callsToday = (agent: string) => summarize({ agent, source: ALL }, 1).total

const INITIAL_AGENTS: Agent[] = [
  {
    ...DEFAULTS,
    ...TEMPLATE_TEXTS['นัดหมาย'],
    id: 'botnoi',
    name: AGENTS[0],
    description: 'ยืนยันนัดหมายและแจ้งต่ออายุสมาชิก',
    status: 'เผยแพร่แล้ว',
    callsToday: callsToday(AGENTS[0]),
    edited: '28 พ.ย. 2569',
  },
  {
    ...DEFAULTS,
    ...TEMPLATE_TEXTS['ขาย'],
    id: 'sales',
    name: AGENTS[1],
    description: 'แนะนำแพ็กเกจและติดตามใบเสนอราคา',
    status: 'เผยแพร่แล้ว',
    callsToday: callsToday(AGENTS[1]),
    edited: '25 พ.ย. 2569',
  },
  {
    ...DEFAULTS,
    ...TEMPLATE_TEXTS['บริการลูกค้า'],
    voice: VOICES[1],
    id: 'service',
    name: AGENTS[2],
    description: 'แจ้งสถานะพัสดุและสำรวจความพึงพอใจ',
    status: 'เผยแพร่แล้ว',
    callsToday: callsToday(AGENTS[2]),
    edited: '19 พ.ย. 2569',
  },
  {
    ...DEFAULTS,
    ...TEMPLATE_TEXTS['เก็บข้อมูล'],
    greeting: '',
    id: 'survey',
    name: 'ผู้ช่วยเก็บข้อมูล',
    description: 'เก็บข้อมูลผู้สมัครก่อนส่งให้ทีมงาน',
    status: 'แบบร่าง',
    callsToday: null,
    edited: '30 พ.ย. 2569',
  },
]

export const { load: loadAgents, save: saveAgents } = createStore('botnoi-demo-agents', INITIAL_AGENTS)

/** Agent ที่รับสายหรือโทรออกได้ แบบร่างยังใช้ไม่ได้ */
export const getPublishedAgents = () => loadAgents().filter((agent) => agent.status === 'เผยแพร่แล้ว')
export const getPublishedNames = () => getPublishedAgents().map((agent) => agent.name)

const TONES = ['cyan', 'violet', 'blue']
/** สีประจำตัว คิดจาก id จึงไม่เปลี่ยนเมื่อเพิ่มหรือลบ Agent ตัวอื่น */
export const getAgentTone = (id: string) => TONES[id.charCodeAt(id.length - 1) % TONES.length]

/** ชุดของหุ่นยนต์ตามหน้าที่ */
export type AgentLook = 'appointment' | 'sales' | 'service' | 'survey'

/** คำที่บอกหน้าที่ เรียงจากเฉพาะไปกว้าง เช่น “หลังการขาย” เป็นงานบริการ ไม่ใช่งานขาย */
const LOOK_WORDS: [AgentLook, RegExp][] = [
  ['appointment', /นัด|จองคิว|จองโต๊ะ/],
  ['service', /บริการ|หลังการขาย|พัสดุ|คืนสินค้า|แจ้งปัญหา|ร้องเรียน|ตอบคำถาม/],
  ['sales', /ขาย|แพ็กเกจ|เสนอราคา|สินค้า|โปรโมชัน/],
  ['survey', /เก็บข้อมูล|สำรวจ|แบบสอบถาม|ผู้สมัคร/],
]
const findLook = (text: string) => LOOK_WORDS.find(([, words]) => words.test(text))?.[0]

/** ดูจากชื่อและคำอธิบายก่อน ไม่พบค่อยดูบรรทัดหน้าที่ในคำสั่ง ว่างคือหุ่นยนต์ชุดปกติ */
export const getAgentLook = ({ name, description, prompt }: Pick<Agent, 'name' | 'description' | 'prompt'>) =>
  findLook(`${name} ${description}`) ?? findLook(prompt.split('\n')[0])

export const getAgentNumbers = (name: string) =>
  loadNumbers()
    .filter((item) => item.agent === name)
    .map((item) => item.number)

export const createAgent = (name: string, description: string, text: StartText): Agent => ({
  ...DEFAULTS,
  ...text,
  id: crypto.randomUUID(),
  name,
  description,
  status: 'แบบร่าง',
  callsToday: null,
  edited: 'วันนี้',
})

export const getAgentUrl = (id: string) => `/agent.html?id=${encodeURIComponent(id)}`

export function getValues({ name, description, greeting, prompt, voice, speed, language }: Agent): AgentValues {
  const tools = loadTools().filter((tool) => tool.usedBy.includes(name))
  const sets = loadSets().filter((set) => set.agents.includes(name))
  return {
    name,
    description,
    greeting,
    prompt,
    voice,
    speed,
    language,
    tools: tools.map((tool) => tool.id),
    sets: sets.map((set) => set.id),
  }
}

export type AgentField = 'name' | 'greeting' | 'prompt'

/** ช่องที่ต้องมีก่อนเผยแพร่ เรียงตามลำดับในหน้า */
export const REQUIRED_FIELDS: { id: AgentField; label: string }[] = [
  { id: 'name', label: 'ชื่อ' },
  { id: 'greeting', label: 'คำทักทาย' },
  { id: 'prompt', label: 'คำสั่ง' },
]

/** แบบร่างต้องมีแค่ชื่อ ส่วนการเผยแพร่ต้องครบทุกช่อง */
export function getAgentErrors(values: AgentValues, otherNames: string[], publishing: boolean) {
  const errors: Partial<Record<AgentField, string>> = {}
  if (!values.name) errors.name = 'กรุณาตั้งชื่อ Agent'
  else if (otherNames.includes(values.name)) errors.name = 'มี Agent ชื่อนี้แล้ว ลองใช้ชื่ออื่น'
  if (publishing && !values.greeting) errors.greeting = 'กรุณาใส่คำทักทาย Agent จะพูดประโยคนี้ก่อนเสมอ'
  if (publishing && !values.prompt) errors.prompt = 'กรุณาใส่คำสั่ง เพื่อให้ Agent รู้ว่าต้องทำอะไร'
  return errors
}

// หน้าอื่นอ้างถึง Agent ด้วยชื่อ เปลี่ยนชื่อแล้วจึงต้องเปลี่ยนตามทุกที่
function renameAgent(from: string, to: string) {
  const rename = (name: string) => (name === from ? to : name)
  saveNumbers(loadNumbers().map((item) => ({ ...item, agent: rename(item.agent) })))
  saveCampaigns(loadCampaigns().map((item) => ({ ...item, agent: rename(item.agent) })))
  saveTools(loadTools().map((tool) => ({ ...tool, usedBy: tool.usedBy.map(rename), agents: tool.agents.map(rename) })))
  saveSets(loadSets().map((set) => ({ ...set, agents: set.agents.map(rename) })))
}

/** ผูกหรือเลิกผูก Tool และชุดความรู้ให้ตรงกับที่เลือก */
function bindAgent(name: string, tools: string[], sets: string[]) {
  const bind = (names: string[], selected: boolean) =>
    selected === names.includes(name) ? names : selected ? [...names, name] : names.filter((item) => item !== name)
  saveTools(loadTools().map((tool) => ({ ...tool, usedBy: bind(tool.usedBy, tools.includes(tool.id)) })))
  saveSets(loadSets().map((set) => ({ ...set, agents: bind(set.agents, sets.includes(set.id)) })))
}

export function updateAgent(agent: Agent, { tools, sets, ...fields }: AgentValues, status: Agent['status']): Agent {
  const updated = { ...agent, ...fields, status, edited: 'วันนี้' }
  if (agent.name !== updated.name) renameAgent(agent.name, updated.name)
  bindAgent(updated.name, tools, sets)
  saveAgents(loadAgents().map((item) => (item.id === agent.id ? updated : item)))
  return updated
}

/** ที่ที่ยังต้องใช้ Agent นี้อยู่ ต้องย้ายออกก่อนจึงลบได้ */
export function getAgentUses(name: string) {
  return [
    ...getAgentNumbers(name).map((number) => ({ label: `รับสายเบอร์ ${number}`, href: '/telephony.html' })),
    ...loadCampaigns()
      .filter((item) => item.agent === name && item.status !== 'done')
      .map((item) => ({ label: `แคมเปญ “${item.name || 'ยังไม่ตั้งชื่อ'}”`, href: '/outbound.html' })),
    ...loadTools()
      .filter((tool) => tool.agents.includes(name))
      .map((tool) => ({ label: `Tool “${tool.name}” ส่งต่อมาที่นี่`, href: '/tools.html' })),
  ]
}

export function deleteAgent({ id, name }: Agent) {
  bindAgent(name, [], [])
  saveAgents(loadAgents().filter((agent) => agent.id !== id))
}
