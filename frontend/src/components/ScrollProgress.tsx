import { useEffect, useRef } from 'react'

/** แถบสีบนสุดของจอ ยาวขึ้นตามระยะที่เลื่อนหน้าเว็บ */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const { scrollHeight, clientHeight, scrollTop } = document.documentElement
        const distance = scrollHeight - clientHeight
        const progress = distance > 0 ? Math.min(1, Math.max(0, scrollTop / distance)) : 0
        if (bar.current) bar.current.style.transform = `scaleX(${progress})`
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    // ความสูงหน้าเปลี่ยนได้เอง เช่น ตอนกางคำตอบ FAQ
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer.disconnect()
    }
  }, [])

  return <div ref={bar} className="scroll-progress" aria-hidden="true" />
}
