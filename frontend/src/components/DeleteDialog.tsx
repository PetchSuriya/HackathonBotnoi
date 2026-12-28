import type { ReactNode } from 'react'
import { Dialog } from './Dialog'

interface DeleteDialogProps {
  name: string
  confirmLabel: string
  /** ผลที่จะตามมา แสดงก่อนคำเตือนว่าย้อนกลับไม่ได้ */
  children?: ReactNode
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteDialog({ name, confirmLabel, children, onCancel, onConfirm }: DeleteDialogProps) {
  return (
    <Dialog title={`ลบ “${name}” ไหม?`} onClose={onCancel}>
      <p>{children} การลบย้อนกลับไม่ได้</p>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={onCancel}>
          ยกเลิก
        </button>
        <button type="button" className="button danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  )
}
