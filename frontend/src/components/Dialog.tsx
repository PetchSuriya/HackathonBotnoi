import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface DialogProps {
  title: string
  children: ReactNode
  /** แผงเต็มความสูงด้านขวา สำหรับฟอร์มยาว */
  drawer?: boolean
  /** เรียกเมื่อกด Esc */
  onClose: () => void
}

/** เปิดทันทีที่แสดง และคืนโฟกัสให้ปุ่มเดิมเมื่อเอาออก */
export function Dialog({ title, children, drawer = false, onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={drawer ? 'dialog drawer' : 'dialog'}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <h2 id="dialog-title">{title}</h2>
      {children}
    </dialog>
  )
}
