import { Logo } from '../components/Logo'
import { FOOTER_GROUPS, LINKS } from '../data/content'
import { t } from '../i18n'

/** พื้นเข้มต่อจากคลื่นเสียงของ Cta แท่งเสียงจึงดูตั้งอยู่บนขอบ Footer */
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo href="#top" />
            <p>{t('สร้างผู้ช่วย AI ที่รับสายและตอบแชทลูกค้าเป็นภาษาไทย')}</p>
            <p>{t('เริ่มได้เองโดยไม่ต้องเขียนโค้ด')}</p>
          </div>
          {FOOTER_GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <strong>{group.title}</strong>
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer-end">
          <p>© 2026 BOTNOI</p>
          <a href={LINKS.privacy}>{t('นโยบายความเป็นส่วนตัว')}</a>
        </div>
      </div>
    </footer>
  )
}
