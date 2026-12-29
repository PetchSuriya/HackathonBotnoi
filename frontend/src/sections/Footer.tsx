import { Logo } from '../components/Logo'
import { FOOTER_GROUPS, LINKS } from '../data/content'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
      <div className="footer-grid">
        <Logo href="#top" />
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
      <p className="muted">
        © 2026 BOTNOI · <a href={LINKS.privacy}>นโยบายความเป็นส่วนตัว</a>
      </p>
      </div>
    </footer>
  )
}
