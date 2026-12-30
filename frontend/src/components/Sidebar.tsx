import { useEffect, useRef, useState } from 'react'
import { useUnreadCount } from '../data/notifications'
import { ChoiceGroup } from './ChoiceGroup'
import { NavIcon } from './Icons'
import type { NavIconName } from './Icons'
import { Logo } from './Logo'
import { t } from '../i18n'

export type Mode = 'voice' | 'chat'

export type PageName = 'Dashboard' | 'Analysis' | 'Agents' | 'Chatbots' | 'Chat test' | 'Tools' | 'Knowledge' | 'ช่องทาง' | 'โทรออก' | 'Developers' | 'แพ็กเกจและเครดิต' | 'ทีมและองค์กร' | 'การแจ้งเตือน' | 'โปรไฟล์ของฉัน'

/** มีเฉพาะเมนูที่กดแล้วไปถึงหน้าจริง Dashboard และ Analysis เป็นข้อมูลสายโทร จึงอยู่ฝั่ง Voice อย่างเดียว */
const MENUS: Record<Mode, { label: string; icon: NavIconName; href: string; shared?: boolean }[]> = {
  voice: [
    { label: 'Dashboard', icon: 'dashboard', href: '/dashboard.html' },
    { label: 'Analysis', icon: 'analysis', href: '/analysis.html' },
    { label: 'Agents', icon: 'agents', href: '/agents.html' },
    { label: 'Tools', icon: 'tools', href: '/tools.html' },
    { label: 'Knowledge', icon: 'knowledge', href: '/knowledge.html' },
    { label: t('ช่องทาง'), icon: 'channels', href: '/channels.html' },
    { label: t('โทรออก'), icon: 'call', href: '/outbound.html' },
    { label: 'Developers', icon: 'code', href: '/developers.html' },
    { label: t('แพ็กเกจและเครดิต'), icon: 'card', href: '/billing.html' },
    { label: t('ทีมและองค์กร'), icon: 'team', href: '/members.html' },
  ],
  chat: [
    { label: 'Chatbots', icon: 'agents', href: '/chatbots.html' },
    { label: 'Chat test', icon: 'test', href: '/chat-test.html' },
    { label: t('ช่องทาง'), icon: 'channels', href: '/chat-channels.html' },
    { label: 'Tools', icon: 'tools', href: '/tools.html?mode=chat', shared: true },
    { label: 'Knowledge', icon: 'knowledge', href: '/knowledge.html?mode=chat', shared: true },
    { label: t('ทีมและองค์กร'), icon: 'team', href: '/members.html?mode=chat', shared: true },
  ],
}

/** หน้าแรกที่ไปเมื่อสลับโหมด */
const MODE_HOME: Record<Mode, string> = { voice: '/channels.html', chat: '/chatbots.html' }

// จำไว้ในเครื่อง เมนูที่พับไว้จึงไม่กางออกเองเมื่อเปลี่ยนหน้า
const COLLAPSED_KEY = 'botnoi-sidebar-collapsed'

function loadCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1'
  } catch {
    return false
  }
}

function saveCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? '1' : '0')
  } catch {
    // เบราว์เซอร์ปิดการเก็บข้อมูล เมนูยังพับได้ แค่ไม่จำข้ามหน้า
  }
}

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
  const [collapsed, setCollapsed] = useState(loadCollapsed)
  const unread = useUnreadCount()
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

  const link = ({ label, icon, href }: { label: string; icon: NavIconName; href: string }) => (
    <a key={label} className="side-item" href={href} aria-current={label === page ? 'page' : undefined} title={collapsed ? label : undefined}>
      <NavIcon name={icon} />
      <span>{label}</span>
    </a>
  )

  return (
    <>
      {open && <div className="backdrop" onClick={onClose} />}
      <aside id="sidebar" className={`sidebar${collapsed ? ' collapsed' : ''}${open ? ' open' : ''}`}>
        <div className="side-head">
          <Logo />
          <button
            type="button"
            className="side-toggle collapse-toggle"
            aria-label={collapsed ? t('กางเมนู') : t('พับเมนู')}
            aria-expanded={!collapsed}
            aria-controls="sidebar"
            onClick={() => {
              setCollapsed(!collapsed)
              saveCollapsed(!collapsed)
            }}
          >
            <NavIcon name={collapsed ? 'expand' : 'collapse'} />
          </button>
          <button ref={closeButton} type="button" className="side-toggle close-toggle" aria-label={t('ปิดเมนู')} onClick={onClose}>
            <NavIcon name="close" />
          </button>
        </div>
        <div className="segmented">
          <ChoiceGroup
            label={t('ประเภทบอท')}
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
        {mode === 'voice' && (
          <button
            type="button"
            className="side-item"
            title={collapsed ? t('ค้นหา') : undefined}
            onClick={() => {
              onClose()
              onNotice(t('การค้นหา'))
            }}
          >
            <NavIcon name="search" />
            <span>{t('ค้นหา')}</span>
          </button>
        )}
        <nav aria-label={t('เมนูหลัก')}>
          {MENUS[mode].filter((item) => !item.shared).map(link)}
          {mode === 'chat' && (
            <p className="side-group">
              <span>{t('ใช้ร่วมกับ Voice')}</span>
            </p>
          )}
          {MENUS[mode].filter((item) => item.shared).map(link)}
        </nav>
        <div className="side-foot">
          <a
            className="side-item"
            href={mode === 'chat' ? '/notifications.html?mode=chat' : '/notifications.html'}
            aria-current={page === t('การแจ้งเตือน') ? 'page' : undefined}
            title={collapsed ? t('การแจ้งเตือน') : undefined}
          >
            <NavIcon name="bell" />
            <span>{t('การแจ้งเตือน')}</span>
            {unread > 0 && (
              <b className="side-count">
                {unread} <i className="visually-hidden">{t('เรื่องที่ยังไม่อ่าน')}</i>
              </b>
            )}
          </a>
          <a
            className="side-item"
            href={mode === 'chat' ? '/profile.html?mode=chat' : '/profile.html'}
            aria-current={page === t('โปรไฟล์ของฉัน') ? 'page' : undefined}
            title={collapsed ? t('โปรไฟล์ของฉัน') : undefined}
          >
            <NavIcon name="user" />
            <span>{t('โปรไฟล์ของฉัน')}</span>
          </a>
          {/* TODO: ล้าง session จริงก่อนไปหน้าเข้าสู่ระบบ */}
          <a className="side-item" href="/login.html" title={collapsed ? t('ออกจากระบบ') : undefined}>
            <NavIcon name="logout" />
            <span>{t('ออกจากระบบ')}</span>
          </a>
        </div>
      </aside>
    </>
  )
}
