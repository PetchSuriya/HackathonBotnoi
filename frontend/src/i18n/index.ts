import { en } from './en'

export type Language = 'th' | 'en'

/** ชื่อภาษาเขียนด้วยภาษานั้นเอง ไม่ต้องแปล คนที่อ่านอีกภาษาไม่ออกจะได้หาเจอ */
export const SITE_LANGUAGES: { id: Language; label: string }[] = [
  { id: 'th', label: 'ไทย' },
  { id: 'en', label: 'English' },
]

const STORAGE_KEY = 'botnoi-language'

function readLanguage(): Language {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'th'
  } catch {
    return 'th'
  }
}

/** อ่านครั้งเดียวตอนเปิดหน้า เปลี่ยนภาษาแล้วโหลดหน้าใหม่ ข้อความในไฟล์ข้อมูลจึงเปลี่ยนตามด้วย */
export const language = readLanguage()
/** ใช้กับวันที่ เวลา และตัวเลข */
export const LOCALE = language === 'en' ? 'en-GB' : 'th-TH'

document.documentElement.lang = language

/** แทนที่ {0} ด้วยค่า และ {0|call|calls} ด้วยจำนวนพร้อมคำเอกพจน์หรือพหูพจน์ */
const fill = (text: string, values: string[]) =>
  text.replace(/\{(\d)(?:\|([^|}]*)\|([^}]*))?\}/g, (_, index: string, one?: string, many?: string) => {
    const value = values[Number(index)] ?? ''
    return one === undefined ? value : `${value} ${value === '1' ? one : many}`
  })

/** ตัดบริบทหลัง | ออก */
const withoutContext = (key: string) => key.split('|')[0]

type Value = string | number | boolean | null | undefined

/**
 * แปลข้อความตามภาษาที่เลือก เขียนไทยไว้ในโค้ด แล้วใส่คำแปลใน en.ts
 * t('บันทึก') หรือ t`ลบ ${name}` (คีย์ใน en.ts คือ 'ลบ {0}')
 *
 * คำไทยเดียวกันแต่อังกฤษใช้คนละคำ ให้ใส่บริบทหลัง | เช่น t('รับสาย|feature')
 *
 * ชนิดที่คืนเป็นข้อความไทยเดิม เพื่อให้ TypeScript ยังตรวจค่าที่ใช้เทียบกัน เช่นสถานะ ได้
 */
export function t<const T extends string>(text: T): T
export function t(parts: TemplateStringsArray, ...values: Value[]): string
export function t(text: string | TemplateStringsArray, ...values: Value[]): string {
  if (typeof text === 'string') return language === 'en' ? (en[text] ?? withoutContext(text)) : withoutContext(text)
  const shown = values.map((value) => (value === null || value === undefined || typeof value === 'boolean' ? '' : String(value)))
  const key = text.map((part, index) => (index < values.length ? `${part}{${index}}` : part)).join('')
  return fill(language === 'en' ? (en[key] ?? withoutContext(key)) : withoutContext(key), shown)
}

document.title = document.title
  .split(' · ')
  .map((part) => t(part))
  .join(' · ')
