import { useState } from 'react'
import { LINKS, NAV_ITEMS } from '../data/content'
import { LanguageButton } from '../components/LanguageButton'
import { Logo } from '../components/Logo'
import { ScrollProgress } from '../components/ScrollProgress'
import { ThemeButton } from '../components/ThemeButton'
import { t } from '../i18n'

export function Header() {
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
          {isMenuOpen ? t('ปิด') : t('เมนู')}
        </button>
        <div id="site-menu" className={isMenuOpen ? 'menu open' : 'menu'}>
          <nav aria-label={t('เมนูหลัก')}>
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setIsMenuOpen(false)}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="row">
            <ThemeButton />
            <LanguageButton />
            <a href={LINKS.login}>{t('เข้าสู่ระบบ')}</a>
            <a className="button primary" href={LINKS.startFree} onClick={() => setIsMenuOpen(false)}>
              {t('เริ่มใช้ฟรี')}
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
