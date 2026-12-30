import { en } from './en'
import { language } from './index'
import type { Language } from './index'

const PREFIX = 'botnoi-demo-'
const LANGUAGE_KEY = 'botnoi-data-language'

/** ข้อความที่มีค่าแทรก ต้องมีตัวหนังสือยาวพอ จะได้ไม่จับคู่กับสิ่งที่ผู้ใช้พิมพ์เองผิด */
const MIN_LETTERS = 6
const escapePattern = (text: string) => text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')
const SLOT = /\{(\d)(?:\|[^}]*)?\}/g

function createTranslator(to: Language) {
  const pairs = Object.entries(en)
    // คำอังกฤษพิมพ์เล็กคำเดียวอาจเป็นชื่อฟิลด์หรือรหัส เช่น status ห้ามแปลกลับ
    .filter(([th, english]) => !th.includes('|') && (to === 'en' || !/^[a-z]+$/.test(english)))
    .map(([th, english]) => (to === 'en' ? [th, english] : [english, th]))
  // คำอังกฤษเดียวกันอาจมาจากไทยหลายคำ ใช้คำแรก
  const exact = new Map(pairs.toReversed() as [string, string][])
  const templates = pairs
    .filter(([from]) => from.includes('{0') && from.replace(SLOT, '').replace(/[^\p{L}\p{M}]/gu, '').length >= MIN_LETTERS)
    .map(([from, target]) => {
      const slots: string[] = []
      const pattern = from
        .split(/(\{\d(?:\|[^}]*)?\})/)
        .map((part) => {
          const slot = /^\{(\d)(?:\|([^|]*)\|([^}]*))?\}$/.exec(part)
          if (!slot) return escapePattern(part)
          slots.push(slot[1])
          return slot[2] ? `(.+?) (?:${escapePattern(slot[2])}|${escapePattern(slot[3])})` : '(.+?)'
        })
        .join('')
      return { pattern: new RegExp(`^${pattern}$`, 's'), slots, target, length: from.length }
    })
    .sort((a, b) => b.length - a.length)

  return function translate(text: string): string {
    const found = exact.get(text)
    if (found !== undefined) return found
    for (const { pattern, slots, target } of templates) {
      const match = pattern.exec(text)
      if (!match) continue
      const values = Object.fromEntries(slots.map((slot, index) => [slot, translate(match[index + 1])]))
      return target.replace(/\{(\d)(?:\|([^|}]*)\|([^}]*))?\}/g, (_, slot: string, one?: string, many?: string) =>
        one === undefined ? values[slot] : `${values[slot]} ${values[slot] === '1' ? one : many}`,
      )
    }
    if (text.includes('\n')) return text.split('\n').map(translate).join('\n')
    return text.startsWith('- ') ? `- ${translate(text.slice(2))}` : text
  }
}

function translateValue(value: unknown, translate: (text: string) => string): unknown {
  if (typeof value === 'string') return translate(value)
  if (Array.isArray(value)) return value.map((item) => translateValue(item, translate))
  if (typeof value !== 'object' || !value) return value
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [translate(key), translateValue(item, translate)]))
}

/** ข้อมูลที่บันทึกไว้ก่อนเปลี่ยนภาษายังเป็นภาษาเดิม แปลให้ตรงกับหน้า ส่วนที่ผู้ใช้พิมพ์เองคงไว้ */
export function translateStoredData() {
  try {
    const saved = sessionStorage.getItem(LANGUAGE_KEY) ?? 'th'
    if (saved === language) return
    const translate = createTranslator(language)
    for (const key of Object.keys(sessionStorage)) {
      const value = key.startsWith(PREFIX) && sessionStorage.getItem(key)
      if (value) sessionStorage.setItem(key, JSON.stringify(translateValue(JSON.parse(value), translate)))
    }
    sessionStorage.setItem(LANGUAGE_KEY, language)
  } catch {
    // เบราว์เซอร์ปิดการเก็บข้อมูล หน้าใช้ข้อมูลตั้งต้นที่แปลแล้ว
  }
}

/** จำภาษา แล้วโหลดหน้าใหม่ ชื่อที่อยู่ในลิงก์ เช่น ?agent= ต้องเปลี่ยนตามด้วย */
export function changeLanguage(next: Language) {
  if (next === language) return
  try {
    localStorage.setItem('botnoi-language', next)
  } catch {
    return
  }
  const translate = createTranslator(next)
  const url = new URL(window.location.href)
  for (const [name, value] of [...url.searchParams]) url.searchParams.set(name, translate(value))
  window.history.replaceState(null, '', url)
  window.location.reload()
}
