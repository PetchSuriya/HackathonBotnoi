import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Dialog } from './Dialog'
import { t } from '../i18n'

const isContact = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || /^\+?\d{9,15}$/.test(value.replace(/[\s-]/g, ''))

export function ContactSalesDialog({ onClose, onSend }: { onClose: () => void; onSend: () => void }) {
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isContact(contact.trim())) return onSend()
    setError(t('กรุณาใส่เบอร์โทรหรืออีเมลที่ติดต่อได้'))
    input.current?.focus()
  }

  return (
    <Dialog title={t('ติดต่อทีมขาย')} onClose={onClose}>
      <p>{t('แพ็กเกจ Enterprise ทีมขายจะช่วยจัดให้ตรงกับการใช้งานของคุณ')}</p>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          {t('เบอร์โทรหรืออีเมล')}
          <input
            ref={input}
            type="text"
            maxLength={100}
            value={contact}
            aria-invalid={Boolean(error)}
            aria-describedby="contact-error"
            onChange={(event) => {
              setContact(event.target.value)
              setError('')
            }}
          />
        </label>
        <p id="contact-error" className="field-error" role="alert">
          {error}
        </p>
        <label className="field">
          {t('อยากให้ช่วยเรื่องอะไร (ไม่บังคับ)')}
          <input type="text" maxLength={200} placeholder={t('เช่น โทรเดือนละ 5,000 สาย')} />
        </label>
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onClose}>
            {t('ยกเลิก')}
          </button>
          <button type="submit" className="button primary">
            {t('ให้ทีมขายติดต่อกลับ')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
