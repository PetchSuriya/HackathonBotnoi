import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Dialog } from './Dialog'
import { t } from '../i18n'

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
    const problem = !trimmed ? t('กรุณาตั้งชื่อชุดความรู้') : existingNames.includes(trimmed) ? t('มีชุดความรู้ชื่อนี้แล้ว ลองใช้ชื่ออื่น') : ''
    if (!problem) return onCreate(trimmed)
    setError(problem)
    input.current?.focus()
  }

  return (
    <Dialog title={t('สร้างชุดความรู้')} onClose={onCancel}>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field" data-tour="set-name">
          {t('ชื่อชุดความรู้')}
          <input
            ref={input}
            type="text"
            placeholder={t('เช่น คู่มือสินค้า')}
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
            {t('ยกเลิก')}
          </button>
          <button type="submit" className="button primary">
            {t('สร้าง')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
