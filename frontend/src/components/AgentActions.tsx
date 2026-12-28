import { useEffect, useRef, useState } from 'react'

interface AgentActionsProps {
  name: string
  onEdit: () => void
  onDelete: () => void
}

/** ปุ่มแก้ไข และเมนู ··· ที่ใช้ลบ */
export function AgentActions({ name, onEdit, onDelete }: AgentActionsProps) {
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
      <button type="button" className="text-button" aria-label={`แก้ไข ${name}`} onClick={onEdit}>
        แก้ไข
      </button>
      <div ref={menu} className="more">
        <button
          ref={toggle}
          type="button"
          className="side-toggle"
          aria-label={`ตัวเลือกเพิ่มเติมของ ${name}`}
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
            ลบ Agent
          </button>
        )}
      </div>
    </div>
  )
}
