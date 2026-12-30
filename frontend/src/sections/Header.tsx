import { useState } from 'react'
import { LINKS, NAV_ITEMS } from '../data/content'
import { GlobeIcon } from '../components/Icons'
import { Logo } from '../components/Logo'
import { ScrollProgress } from '../components/ScrollProgress'
import { ThemeButton } from '../components/ThemeButton'

export function Header() {
  // TODO: ต่อกับระบบแปลภาษา ตอนนี้เก็บค่าที่เลือกไว้เท่านั้น
  const [language, setLanguage] = useState('TH')
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="site-header">
      <ScrollProgress />
      <div className="container">
        <Logo href="#top" />
        <button
          type="button"
          className="button menu-toggle"
          aria-expanded={isMenuOpen}
          aria-controls="site-menu"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? 'ปิด' : 'เมนู'}
        </button>
        <div id="site-menu" className={isMenuOpen ? 'menu open' : 'menu'}>
          <nav aria-label="เมนูหลัก">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setIsMenuOpen(false)}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="row">
            <ThemeButton />
            <span className="language" title="เปลี่ยนภาษา">
              <GlobeIcon />
              <select
                aria-label="ภาษาของเว็บไซต์"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
              >
                <option value="TH">ไทย</option>
                <option value="EN">English</option>
              </select>
            </span>
            <a href={LINKS.login}>เข้าสู่ระบบ</a>
            <a className="button primary" href={LINKS.startFree} onClick={() => setIsMenuOpen(false)}>
              เริ่มใช้ฟรี
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
