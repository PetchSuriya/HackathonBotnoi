import { useEffect, useState } from 'react'
import { t } from '../i18n'

/** ปุ่มลอยกลับไปที่ไมค์ ซ่อนขณะที่ Hero อยู่บนจอ และช่วงท้ายหน้าที่มีปุ่มเริ่มใช้อยู่แล้ว */
export function FloatingCta() {
  const [isHidden, setIsHidden] = useState(true)

  useEffect(() => {
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => (isIntersecting ? visible.add(target) : visible.delete(target)))
      setIsHidden(visible.size > 0)
    })
    document.querySelectorAll('#hero, #cta, .site-footer').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  if (isHidden) return null
  return (
    <a className="button primary floating" href="#hero">
      {t('ทดลองคุยกับ Voicebot')}
    </a>
  )
}
