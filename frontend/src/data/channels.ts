// ข้อมูลจำลองของหน้าช่องทาง
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง
import type { NavIconName } from '../components/Icons'
import { AGENTS } from './dashboard'
import { t } from '../i18n'

export interface Channel {
  id: string
  name: string
  description: string
  icon: NavIconName
  status: 'connected' | 'disconnected' | 'soon'
  /** จุดรับสายของช่องทางนี้ และ Agent ที่รับ */
  lines: { label: string; agent: string }[]
}

/** สายพร้อมกัน ใช้รวมทุกช่องทาง */
export const CONCURRENT_CALLS = { active: 0, max: 1 }

export const PHONE_ID = 'phone'

export const PHONE_LINES: Channel['lines'] = [
  { label: '02-xxx-1188', agent: AGENTS[0] },
  { label: '02-xxx-4520', agent: AGENTS[1] },
  { label: '02-xxx-7305', agent: AGENTS[2] },
]

export const INITIAL_CHANNELS: Channel[] = [
  {
    id: PHONE_ID,
    name: t('เบอร์โทรศัพท์'),
    description: t('ลูกค้าโทรเข้าเบอร์ของคุณ แล้ว Agent รับสายให้ทันที'),
    icon: 'phone',
    status: 'connected',
    lines: PHONE_LINES,
  },
  {
    id: 'web',
    name: 'Web browser',
    description: t('ลูกค้ากดคุยกับ Agent จากหน้าเว็บไซต์ของคุณ ไม่ต้องโทรออก'),
    icon: 'globe',
    status: 'disconnected',
    lines: [{ label: t('Agent ที่รับสาย'), agent: AGENTS[0] }],
  },
  {
    id: 'digital-human',
    name: 'Digital human',
    description: t('คุยกับ Agent ผ่านตัวละครเสมือนที่ขยับปากและแสดงสีหน้าได้'),
    icon: 'user',
    status: 'soon',
    lines: [],
  },
  {
    id: 'genesys',
    name: 'Genesys Cloud',
    description: t('ให้ Agent รับสายจากคอลเซ็นเตอร์ที่ใช้ Genesys Cloud อยู่แล้ว'),
    icon: 'cloud',
    status: 'disconnected',
    lines: [{ label: t('Agent ที่รับสาย'), agent: AGENTS[0] }],
  },
]

export function getStatusLabel(channel: Channel) {
  if (channel.status === 'soon') return t('เร็ว ๆ นี้')
  if (channel.status === 'disconnected') return t('ยังไม่เชื่อม')
  return channel.id === PHONE_ID ? t`เชื่อมแล้ว · ${channel.lines.length} เบอร์` : t('เชื่อมแล้ว')
}
