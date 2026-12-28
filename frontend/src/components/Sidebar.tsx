import { useEffect, useRef, useState } from 'react'
import { NavIcon } from './Icons'
import type { NavIconName } from './Icons'

const OTHER_PAGES: { label: string; icon: NavIconName }[] = [
  { label: 'Analysis', icon: 'analysis' },
  { label: 'Agents', icon: 'agents' },
  { label: 'ช่องทาง', icon: 'channels' },
  { label: 'โทรออก', icon: 'call' },
  { label: 'ตั้งค่า', icon: 'settings' },
]

type Props = {
  /** จอเล็ก: เมนูเลื่อนออกมาทับหน้าจอ */
  open: boolean
  onClose: () => void
  onNotice: (feature: string) => void
}

/** จอใหญ่พับเหลือแต่ไอคอนได้ จอเล็กเป็นเมนูที่เลื่อนออกมาจากด้านซ้าย */
export function Sidebar({ open, onClose, onNotice }: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeButton.current?.focus()
    const wide = window.matchMedia('(min-width: 961px)')
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    wide.addEventListener('change', onClose)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      wide.removeEventListener('change', onClose)
    }
  }, [open, onClose])

  const item = (label: string, icon: NavIconName, feature: string) => (
    <button
      key={label}
      type="button"
      className="side-item"
      title={collapsed ? label : undefined}
      onClick={() => {
        onClose()
        onNotice(feature)
      }}
    >
      <NavIcon name={icon} />
      <span>{label}</span>
    </button>
  )

  return (
    <>
      {open && <div className="backdrop" onClick={onClose} />}
      <aside id="sidebar" className={`sidebar${collapsed ? ' collapsed' : ''}${open ? ' open' : ''}`}>
        <div className="side-head">
          <a className="logo" href="/">
            BOTNOI
          </a>
          <button
            type="button"
            className="side-toggle collapse-toggle"
            aria-label={collapsed ? 'กางเมนู' : 'พับเมนู'}
            aria-expanded={!collapsed}
            aria-controls="sidebar"
            onClick={() => setCollapsed(!collapsed)}
          >
            <NavIcon name={collapsed ? 'expand' : 'collapse'} />
          </button>
          <button ref={closeButton} type="button" className="side-toggle close-toggle" aria-label="ปิดเมนู" onClick={onClose}>
            <NavIcon name="close" />
          </button>
        </div>
        {item('ค้นหา', 'search', 'การค้นหา')}
        <nav aria-label="เมนูหลัก">
          <a className="side-item" href="/dashboard.html" aria-current="page" title={collapsed ? 'Dashboard' : undefined}>
            <NavIcon name="dashboard" />
            <span>Dashboard</span>
          </a>
          {OTHER_PAGES.map((page) => item(page.label, page.icon, `หน้า ${page.label} `))}
        </nav>
        <div className="side-foot">
          {item('การแจ้งเตือน', 'bell', 'การแจ้งเตือน')}
          {item('บัญชีผู้ใช้', 'user', 'เมนูบัญชี')}
        </div>
      </aside>
    </>
  )
}
