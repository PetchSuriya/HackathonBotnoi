import { useEffect, useRef, useState } from 'react'
import { ChoiceGroup } from './ChoiceGroup'
import { NavIcon } from './Icons'
import type { NavIconName } from './Icons'

const PAGES = [
  { label: 'Dashboard', icon: 'dashboard', href: '/dashboard.html' },
  { label: 'Analysis', icon: 'analysis', href: '/analysis.html' },
  { label: 'Agents', icon: 'agents', href: '/agents.html' },
  { label: 'Tools', icon: 'tools', href: '/tools.html' },
  { label: 'Knowledge', icon: 'knowledge', href: '/knowledge.html' },
  { label: 'ช่องทาง', icon: 'channels', href: '/channels.html' },
] as const

export type PageName = (typeof PAGES)[number]['label']

// เมนูที่ยังไม่มีหน้าปลายทาง
const OTHER_PAGES: { label: string; icon: NavIconName }[] = [
  { label: 'โทรออก', icon: 'call' },
  { label: 'ตั้งค่า', icon: 'settings' },
]

type Props = {
  page: PageName
  /** จอเล็ก: เมนูเลื่อนออกมาทับหน้าจอ */
  open: boolean
  onClose: () => void
  onNotice: (feature: string) => void
}

/** จอใหญ่พับเหลือแต่ไอคอนได้ จอเล็กเป็นเมนูที่เลื่อนออกมาจากด้านซ้าย */
export function Sidebar({ page, open, onClose, onNotice }: Props) {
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
        <div className="segmented">
          <ChoiceGroup
            label="ประเภทบอท"
            options={[
              { id: 'voice', label: 'Voice' },
              { id: 'chat', label: 'Chat' },
            ]}
            value="voice"
            onChange={(id) => {
              if (id !== 'chat') return
              onClose()
              onNotice('โหมด Chat ')
            }}
          />
        </div>
        {item('ค้นหา', 'search', 'การค้นหา')}
        <nav aria-label="เมนูหลัก">
          {PAGES.map(({ label, icon, href }) => (
            <a
              key={label}
              className="side-item"
              href={href}
              aria-current={label === page ? 'page' : undefined}
              title={collapsed ? label : undefined}
            >
              <NavIcon name={icon} />
              <span>{label}</span>
            </a>
          ))}
          {OTHER_PAGES.map(({ label, icon }) => item(label, icon, `หน้า ${label} `))}
        </nav>
        <div className="side-foot">
          {item('การแจ้งเตือน', 'bell', 'การแจ้งเตือน')}
          {item('บัญชีผู้ใช้', 'user', 'เมนูบัญชี')}
        </div>
      </aside>
    </>
  )
}
