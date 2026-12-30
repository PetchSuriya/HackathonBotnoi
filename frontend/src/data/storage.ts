import { useEffect } from 'react'
import { translateStoredData } from '../i18n/stored'

// ต้องทำก่อนหน้าใดอ่านข้อมูล
translateStoredData()

/** แจ้งเมื่อมีการบันทึก เพื่อให้ตัวเลขในเมนูเปลี่ยนตาม */
export const STORE_EVENT = 'botnoi-demo-saved'

/** แท็บที่เปิดค้างอาจจำข้อมูลรูปแบบเก่าไว้ เติมส่วนที่ขาดด้วยค่าเริ่มต้น หน้าจะได้ไม่ว่าง */
function withDefaults<T>(saved: unknown, initial: T): T {
  if (typeof saved !== 'object' || !saved || Array.isArray(saved) !== Array.isArray(initial)) return initial
  return Array.isArray(initial) ? (saved as T) : { ...initial, ...saved }
}

/** Mockup: จำข้อมูลไว้ในแท็บนี้ เพื่อให้ทุกหน้าเห็นข้อมูลตรงกัน ปิดแท็บแล้วกลับเป็นค่าเดิม */
export function createStore<T>(key: string, initial: T) {
  return {
    load(): T {
      try {
        const saved = sessionStorage.getItem(key)
        return saved ? withDefaults(JSON.parse(saved), initial) : initial
      } catch {
        return initial
      }
    },
    save(value: T) {
      try {
        sessionStorage.setItem(key, JSON.stringify(value))
        window.dispatchEvent(new Event(STORE_EVENT))
      } catch {
        // เบราว์เซอร์ปิดการเก็บข้อมูลหรือข้อมูลใหญ่เกิน หน้านี้ยังใช้ได้ แต่หน้าอื่นจะไม่เห็นค่าที่แก้
      }
    },
  }
}

/** กดย้อนกลับแล้วเบราว์เซอร์อาจแสดงหน้าเดิมที่จำไว้ จึงโหลดใหม่ให้ได้ข้อมูลล่าสุด */
export function useReloadOnReturn() {
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload()
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])
}
