import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { NavIcon } from './Icons'
import { Sidebar } from './Sidebar'
import type { Mode, PageName } from './Sidebar'

interface AppShellProps {
  mode?: Mode
  page: PageName
  /** ใช้แบบฟังก์ชันเมื่อหน้านั้นต้องแสดงข้อความแจ้งเตือนเอง */
  children: ReactNode | ((notify: (message: string) => void) => ReactNode)
}

/** โครงของทุกหน้าหลังเข้าสู่ระบบ: แถบเมนู แถบบนของจอเล็ก และข้อความแจ้งเตือน */
export function AppShell({ mode = 'voice', page, children }: AppShellProps) {
  const [notice, setNotice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  // ปิดเมนูแล้วคืนโฟกัสให้ปุ่มที่ใช้เปิด
  useEffect(() => {
    if (!menuOpen) return
    const button = menuButton.current
    return () => button?.focus()
  }, [menuOpen])

  return (
    <div className="dashboard">
      <Sidebar
        mode={mode}
        page={page}
        open={menuOpen}
        onClose={closeMenu}
        onNotice={(feature) => setNotice(`${feature}ยังไม่เปิดใช้งานในตัวอย่างนี้`)}
      />

      <div className="dashboard-body" inert={menuOpen}>
        <header className="mobile-bar">
          <button
            ref={menuButton}
            type="button"
            className="side-toggle"
            aria-label="เปิดเมนู"
            aria-expanded={menuOpen}
            aria-controls="sidebar"
            onClick={() => setMenuOpen(true)}
          >
            <NavIcon name="menu" />
          </button>
          <a className="logo" href="/">
            BOTNOI
          </a>
        </header>

        <main className="container">{typeof children === 'function' ? children(setNotice) : children}</main>
      </div>

      <p className={notice ? 'toast' : undefined} role="status">
        {notice}
        {notice && (
          <button type="button" className="text-button" onClick={() => setNotice('')}>
            ปิด
          </button>
        )}
      </p>
    </div>
  )
}
