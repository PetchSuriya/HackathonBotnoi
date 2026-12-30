// ข้อมูลจำลองของหน้า Knowledge
// TODO: เปลี่ยนให้ดึง อัปโหลด และบันทึกผ่าน API จริง
import { AGENTS } from './dashboard'
import { createStore } from './storage'
import { LOCALE, t } from '../i18n'

const KB = 1024
const MB = 1024 * KB

export const FILE_TYPES = ['.pdf', '.docx', '.txt', '.md']
export const FILE_TYPES_LABEL = 'PDF, DOCX, TXT, MD'
const MAX_FILE_SIZE = 10 * MB
export const MAX_STORAGE = 50 * MB
export const MAX_FILES = 25

export interface KnowledgeFile {
  id: string
  name: string
  size: number
  status: 'พร้อมใช้' | 'กำลังประมวลผล'
}

export interface KnowledgeSet {
  id: string
  name: string
  agents: string[]
  files: KnowledgeFile[]
}

/** ไฟล์ตัวอย่างที่ค้างสถานะกำลังประมวลผลไว้ให้เห็น */
export const DEMO_PROCESSING_FILE = 'prices'

export const INITIAL_SETS: KnowledgeSet[] = [
  {
    id: 'products',
    name: t('คู่มือสินค้า'),
    agents: [AGENTS[0]],
    files: [
      { id: 'manual', name: t('คู่มือ.pdf'), size: 2.1 * MB, status: t('พร้อมใช้') },
      { id: DEMO_PROCESSING_FILE, name: t('ราคา.docx'), size: 0.4 * MB, status: t('กำลังประมวลผล') },
      { id: 'faq', name: 'faq.md', size: 12 * KB, status: t('พร้อมใช้') },
    ],
  },
  {
    id: 'refund',
    name: t('นโยบายคืนเงิน'),
    agents: [AGENTS[2]],
    files: [
      { id: 'policy', name: t('นโยบายคืนเงิน.pdf'), size: 1.6 * MB, status: t('พร้อมใช้') },
      { id: 'steps', name: t('ขั้นตอนขอคืนเงิน.docx'), size: 0.7 * MB, status: t('พร้อมใช้') },
    ],
  },
  {
    id: 'questions',
    name: 'FAQ',
    agents: [AGENTS[1]],
    files: [{ id: 'questions', name: t('คำถามที่พบบ่อย.txt'), size: 38 * KB, status: t('พร้อมใช้') }],
  },
]

export const { load: loadSets, save: saveSets } = createStore('botnoi-demo-knowledge', INITIAL_SETS)

const TONES = ['cyan', 'violet', 'blue']
/** สีปก คิดจาก id จึงไม่เปลี่ยนเมื่อเพิ่มชุดอื่น */
export const getTone = (id: string) => TONES[id.charCodeAt(0) % TONES.length]

export function getUsage(sets: KnowledgeSet[]) {
  const files = sets.flatMap((set) => set.files)
  return { count: files.length, bytes: files.reduce((total, file) => total + file.size, 0) }
}

const formatNumber = (value: number) => value.toLocaleString(LOCALE, { maximumFractionDigits: 1 })
export const formatMegabytes = (bytes: number) => formatNumber(bytes / MB)
export const formatSize = (bytes: number) =>
  bytes < 0.1 * MB ? `${Math.ceil(bytes / KB).toLocaleString()} KB` : `${formatMegabytes(bytes)} MB`

/** แยกไฟล์ที่เพิ่มได้ออกจากไฟล์ที่ติดเงื่อนไข พร้อมเหตุผลของแต่ละไฟล์ */
export function checkFiles(files: File[], existingNames: string[], usage: { count: number; bytes: number }) {
  const accepted: File[] = []
  const errors: string[] = []
  const names = new Set(existingNames)
  let { count, bytes } = usage
  for (const file of files) {
    let problem = ''
    if (!FILE_TYPES.some((type) => file.name.toLowerCase().endsWith(type))) problem = t`ใช้ได้เฉพาะ ${FILE_TYPES_LABEL}`
    else if (file.size > MAX_FILE_SIZE) problem = t('ใหญ่เกิน 10 MB')
    else if (names.has(file.name)) problem = t('มีไฟล์ชื่อนี้ในชุดแล้ว')
    else if (count >= MAX_FILES) problem = t`ครบ ${MAX_FILES} ไฟล์แล้ว`
    else if (bytes + file.size > MAX_STORAGE) problem = t('พื้นที่ไม่พอ')
    if (problem) {
      errors.push(`${file.name}: ${problem}`)
      continue
    }
    accepted.push(file)
    names.add(file.name)
    count += 1
    bytes += file.size
  }
  return { accepted, errors }
}
