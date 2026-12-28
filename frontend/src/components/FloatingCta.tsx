import { useEffect, useState } from 'react'

/** ปุ่มลอยกลับไปที่ไมค์ ซ่อนไว้ขณะที่ Hero ยังอยู่บนจอ */
export function FloatingCta() {
  const [isHeroVisible, setIsHeroVisible] = useState(true)

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => setIsHeroVisible(entry.isIntersecting))
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  if (isHeroVisible) return null
  return (
    <a className="button primary floating" href="#hero">
      ทดลองคุยกับ Voicebot
    </a>
  )
}
