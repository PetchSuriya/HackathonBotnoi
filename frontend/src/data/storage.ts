import { useEffect } from 'react'

/** Mockup: จำข้อมูลไว้ในแท็บนี้ เพื่อให้ทุกหน้าเห็นข้อมูลตรงกัน ปิดแท็บแล้วกลับเป็นค่าเดิม */
export function createStore<T>(key: string, initial: T) {
  return {
    load(): T {
      try {
        const saved = sessionStorage.getItem(key)
        return saved ? JSON.parse(saved) : initial
      } catch {
        return initial
      }
    },
    save(value: T) {
      try {
        sessionStorage.setItem(key, JSON.stringify(value))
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
