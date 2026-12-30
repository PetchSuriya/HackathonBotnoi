import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'

interface AgentActionsProps {
  name: string
  /** ไม่ใส่เมื่อมีปุ่มแก้ไขอยู่ที่อื่นแล้ว */
  editHref?: string
  onDelete: () => void
}

/** ลิงก์แก้ไข และเมนู ··· ที่ใช้ลบ */
export function AgentActions({ name, editHref, onDelete }: AgentActionsProps) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="agent-actions">
      {editHref && (
        <a className="crumb" aria-label={t`แก้ไข ${name}`} href={editHref}>
          {t('แก้ไข')}
        </a>
      )}
      <div ref={menu} className="more">
        <button
          ref={toggle}
          type="button"
          className="side-toggle"
          aria-label={t`ตัวเลือกเพิ่มเติมของ ${name}`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          ···
        </button>
        {open && (
          <button
            type="button"
            className="more-item"
            onClick={() => {
              setOpen(false)
              toggle.current?.focus()
              onDelete()
            }}
          >
            {t('ลบ Agent')}
          </button>
        )}
      </div>
    </div>
  )
}
