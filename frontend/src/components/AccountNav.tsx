/** ไม่ใส่ href ถ้ายังไม่มีหน้าปลายทาง */
const ACCOUNT_PAGES: { label: string; href?: string }[] = [
  { label: 'โปรไฟล์' },
  { label: 'ความปลอดภัย (2FA)' },
  { label: 'Workspace' },
  { label: 'สมาชิก', href: '/members.html' },
  { label: 'แพ็กเกจและเครดิต', href: '/billing.html' },
  { label: 'Audit log' },
  { label: 'Developers', href: '/developers.html' },
  { label: 'การแจ้งเตือน' },
  { label: 'ธีม / ภาษา' },
]

interface AccountNavProps {
  current: string
  notify: (message: string) => void
}

export function AccountNav({ current, notify }: AccountNavProps) {
  return (
    <nav className="account-nav" aria-label="เมนูบัญชี">
      {ACCOUNT_PAGES.map(({ label, href }) =>
        href ? (
          <a key={label} href={href} aria-current={label === current ? 'page' : undefined}>
            {label}
          </a>
        ) : (
          <button key={label} type="button" onClick={() => notify(`หน้า ${label} ยังไม่เปิดใช้งานในตัวอย่างนี้`)}>
            {label}
          </button>
        ),
      )}
    </nav>
  )
}
