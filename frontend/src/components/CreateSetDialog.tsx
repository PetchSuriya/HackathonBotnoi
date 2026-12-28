import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Dialog } from './Dialog'

interface CreateSetDialogProps {
  existingNames: string[]
  onCancel: () => void
  onCreate: (name: string) => void
}

export function CreateSetDialog({ existingNames, onCancel, onCreate }: CreateSetDialogProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    const problem = !trimmed ? 'กรุณาตั้งชื่อชุดความรู้' : existingNames.includes(trimmed) ? 'มีชุดความรู้ชื่อนี้แล้ว ลองใช้ชื่ออื่น' : ''
    if (!problem) return onCreate(trimmed)
    setError(problem)
    input.current?.focus()
  }

  return (
    <Dialog title="สร้างชุดความรู้" onClose={onCancel}>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          ชื่อชุดความรู้
          <input
            ref={input}
            type="text"
            placeholder="เช่น คู่มือสินค้า"
            maxLength={60}
            value={name}
            aria-invalid={Boolean(error)}
            aria-describedby="set-name-error"
            onChange={(event) => {
              setName(event.target.value)
              setError('')
            }}
          />
        </label>
        <p id="set-name-error" className="field-error" role="alert">
          {error}
        </p>
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            ยกเลิก
          </button>
          <button type="submit" className="button primary">
            สร้าง
          </button>
        </div>
      </form>
    </Dialog>
  )
}
