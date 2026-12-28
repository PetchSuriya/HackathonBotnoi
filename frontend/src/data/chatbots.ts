// ข้อมูลจำลองของหน้า Agents แชท ชื่อและช่องทางตรงกับหน้าช่องทางฝั่ง Chat
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import type { Mode } from '../components/Sidebar'
import { CLOSING_RULE, createAgent, loadAgents, writePrompt } from './agents'
import type { Agent } from './agents'
import { INITIAL_CONNECTIONS } from './chatChannels'
import { createStore } from './storage'

export interface ChatAgent extends Agent {
  /** ช่องทางที่เลือกไว้ตอนสร้าง ต้องไปเชื่อมต่อที่หน้าช่องทางก่อนจึงใช้ได้ */
  channels: string[]
}

const TEXTS: Record<string, { description: string; greeting: string; prompt: string }> = {
  แชทร้านค้า: {
    description: 'ตอบเรื่องสินค้า ราคา และการสั่งซื้อ',
    greeting: 'สวัสดีค่ะ ยินดีต้อนรับสู่ร้านค่ะ สนใจสินค้าชิ้นไหนอยู่คะ',
    prompt: writePrompt('ตอบแชทเรื่องสินค้า ราคา และการสั่งซื้อ', ['บอกเฉพาะราคาที่มีในเอกสาร ห้ามเดาราคา', CLOSING_RULE]),
  },
  แชทหลังการขาย: {
    description: 'แจ้งสถานะพัสดุและรับเรื่องเปลี่ยนคืนสินค้า',
    greeting: 'สวัสดีค่ะ แจ้งเลขคำสั่งซื้อได้เลยค่ะ จะช่วยตรวจสอบให้',
    prompt: writePrompt('แจ้งสถานะพัสดุและรับเรื่องเปลี่ยนคืนสินค้า', ['ถามเลขคำสั่งซื้อก่อนตอบเรื่องพัสดุ', CLOSING_RULE]),
  },
}

/** id คือชื่อตั้งต้น หน้าช่องทางและ Chat test ใช้ id นี้ จึงเปลี่ยนชื่อ Agent ได้โดยข้อมูลไม่หลุด */
const INITIAL_CHAT_AGENTS: ChatAgent[] = Object.entries(INITIAL_CONNECTIONS).map(([name, { line, website }]) => ({
  ...createAgent(name, TEXTS[name].description, TEXTS[name]),
  id: name,
  channels: [line && 'LINE', website && 'เว็บ'].filter(Boolean),
  status: 'เผยแพร่แล้ว',
  edited: '28 พ.ย. 2569',
}))

export const chatAgentStore = createStore('botnoi-demo-chat-agents', INITIAL_CHAT_AGENTS)
export const { load: loadChatAgents, save: saveChatAgents } = chatAgentStore

export const loadAgentsOf = (mode: Mode): Agent[] => (mode === 'chat' ? loadChatAgents() : loadAgents())

/** Tools และ Knowledge อ้างถึง Agent ด้วยชื่อ ชื่อจึงต้องไม่ซ้ำกันทั้งฝั่ง Voice และ Chat */
export const getAllAgentNames = () => [...loadAgents(), ...loadChatAgents()].map((agent) => agent.name)
