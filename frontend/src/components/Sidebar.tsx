import { useEffect, useRef, useState } from 'react'
import { ChoiceGroup } from './ChoiceGroup'
import { NavIcon } from './Icons'
import type { NavIconName } from './Icons'

export type Mode = 'voice' | 'chat'

export type PageName = 'Dashboard' | 'Analysis' | 'Agents' | 'Chatbots' | 'Chat test' | 'Tools' | 'Knowledge' | 'ช่องทาง' | 'โทรออก' | 'Developers' | 'แพ็กเกจและเครดิต' | 'บัญชี'

/** ไม่ใส่ href ถ้ายังไม่มีหน้าปลายทาง */
const MENUS: Record<Mode, { label: string; icon: NavIconName; href?: string }[]> = {
  voice: [
    { label: 'Dashboard', icon: 'dashboard', href: '/dashboard.html' },
    { label: 'Analysis', icon: 'analysis', href: '/analysis.html' },
    { label: 'Agents', icon: 'agents', href: '/agents.html' },
    { label: 'Tools', icon: 'tools', href: '/tools.html' },
    { label: 'Knowledge', icon: 'knowledge', href: '/knowledge.html' },
    { label: 'ช่องทาง', icon: 'channels', href: '/channels.html' },
    { label: 'โทรออก', icon: 'call', href: '/outbound.html' },
    { label: 'Developers', icon: 'code', href: '/developers.html' },
    { label: 'แพ็กเกจและเครดิต', icon: 'card', href: '/billing.html' },
    { label: 'บัญชี', icon: 'settings', href: '/members.html' },
  ],
  chat: [
    { label: 'Dashboard', icon: 'dashboard', href: '/chat-dashboard.html' },
    { label: 'Analysis', icon: 'analysis', href: '/chat-analysis.html' },
    { label: 'Chatbots', icon: 'agents', href: '/chatbots.html' },
    { label: 'Chat test', icon: 'test', href: '/chat-test.html' },
    { label: 'ช่องทาง', icon: 'channels', href: '/chat-channels.html' },
    { label: 'Tools', icon: 'tools', href: '/chat-tools.html' },
    { label: 'Knowledge', icon: 'knowledge', href: '/chat-knowledge.html' },
    { label: 'บัญชี', icon: 'settings', href: '/chat-members.html' },
  ],
}

/** หน้าแรกที่ไปเมื่อสลับโหมด */
const MODE_HOME: Record<Mode, string> = { voice: '/channels.html', chat: '/chat-channels.html' }

type Props = {
  mode: Mode
  page: PageName
  /** จอเล็ก: เมนูเลื่อนออกมาทับหน้าจอ */
  open: boolean
  onClose: () => void
  onNotice: (feature: string) => void
}

/** จอใหญ่พับเหลือแต่ไอคอนได้ จอเล็กเป็นเมนูที่เลื่อนออกมาจากด้านซ้าย */
export function Sidebar({ mode, page, open, onClose, onNotice }: Props) {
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
            value={mode}
            onChange={(id) => {
              if (id !== mode) window.location.assign(MODE_HOME[id as Mode])
            }}
          />
        </div>
        {item('ค้นหา', 'search', 'การค้นหา')}
        <nav aria-label="เมนูหลัก">
          {MENUS[mode].map(({ label, icon, href }) =>
            href ? (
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
            ) : (
              item(label, icon, `หน้า ${label} ${mode === 'chat' ? 'ของโหมด Chat ' : ''}`)
            ),
          )}
        </nav>
        <div className="side-foot">
          {item('การแจ้งเตือน', 'bell', 'การแจ้งเตือน')}
          {item('บัญชีผู้ใช้', 'user', 'เมนูบัญชี')}
          {/* TODO: ล้าง session จริงก่อนไปหน้าเข้าสู่ระบบ */}
          <a className="side-item" href="/login.html" title={collapsed ? 'ออกจากระบบ' : undefined}>
            <NavIcon name="logout" />
            <span>ออกจากระบบ</span>
          </a>
        </div>
      </aside>
    </>
  )
}
