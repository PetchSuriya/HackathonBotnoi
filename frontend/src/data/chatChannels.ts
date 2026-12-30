import { t } from '../i18n'

// ข้อมูลจำลองของหน้าช่องทางฝั่ง Chat
// TODO: เปลี่ยนให้ดึงและบันทึกผ่าน API จริง

export type ChatChannelId = 'line' | 'website'

/** บัญชีหรือเว็บไซต์ที่เชื่อมไว้ของแต่ละช่องทาง ว่างคือยังไม่เชื่อม */
export type Connections = Record<ChatChannelId, string>

export interface ChatChannel {
  id: ChatChannelId
  name: string
  description: string
  field: string
  placeholder: string
  error: string
  /** คืนค่าที่พร้อมบันทึก หรือค่าว่างถ้าผิดรูปแบบ */
  parse: (value: string) => string
}

export const CHAT_CHANNELS: ChatChannel[] = [
  {
    id: 'line',
    name: 'LINE',
    description: t('ตอบแชทลูกค้าที่ทักเข้ามาทาง LINE Official Account ของร้าน'),
    field: t('LINE ID ของร้าน'),
    placeholder: '@shopname',
    error: t('LINE ID ต้องขึ้นต้นด้วย @ ตามด้วยตัวอักษรภาษาอังกฤษหรือตัวเลข เช่น @shopname'),
    parse: (value) => (/^@[a-z0-9._-]+$/i.test(value) ? value : ''),
  },
  {
    id: 'website',
    name: 'Website widget',
    description: t('วางปุ่มแชทไว้มุมหน้าเว็บ ให้ลูกค้าถามได้โดยไม่ต้องออกจากเว็บไซต์'),
    field: t('เว็บไซต์ที่จะวางปุ่มแชท'),
    placeholder: 'www.example.com',
    error: t('กรุณาใส่ชื่อเว็บไซต์ เช่น www.example.com'),
    parse: (value) => {
      const host = value.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase()
      return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : ''
    },
  },
]

export const INITIAL_CONNECTIONS: Record<string, Connections> = {
  [t('แชทร้านค้า')]: { line: '@shopname', website: '' },
  [t('แชทหลังการขาย')]: { line: '@shopcare', website: 'www.example.com' },
}

export const CHAT_AGENTS = Object.keys(INITIAL_CONNECTIONS)
