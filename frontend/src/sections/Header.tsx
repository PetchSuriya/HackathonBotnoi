import { useState } from 'react'
import { LINKS, NAV_ITEMS } from '../data/content'

export function Header() {
  // TODO: ต่อกับระบบแปลภาษา ตอนนี้เก็บค่าที่เลือกไว้เท่านั้น
  const [language, setLanguage] = useState('TH')
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="container">
        <a className="logo" href="#top">
          BOTNOI
        </a>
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
            <select
              aria-label="ภาษาของเว็บไซต์"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <option>TH</option>
              <option>EN</option>
            </select>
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
