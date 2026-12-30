import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { DEMO_CODE, DEMO_SETUP_KEY } from '../data/profile'
import { Dialog } from './Dialog'
import { t } from '../i18n'

/** เปิด 2FA แบบจำลอง: เพิ่มบัญชีในแอปยืนยันตัวตน แล้วใส่รหัส 6 หลัก */
export function TwoFactorDialog({ onCancel, onDone }: { onCancel: () => void; onDone: () => void }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (code === DEMO_CODE) return onDone()
    setError(code.length === 6 ? t('รหัสไม่ถูกต้อง ลองใหม่อีกครั้ง') : t('กรุณาใส่รหัสให้ครบ 6 หลัก'))
    input.current?.focus()
  }

  return (
    <Dialog title={t('เปิดการยืนยัน 2 ขั้น')} onClose={onCancel}>
      <ol className="two-factor-steps">
        <li>
          {t('เปิดแอปยืนยันตัวตนในมือถือ เช่น Google Authenticator แล้วใส่รหัสตั้งค่านี้')}
          <code>{DEMO_SETUP_KEY}</code>
        </li>
        <li>{t('ใส่รหัส 6 หลักที่แอปแสดง')}</li>
      </ol>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          {t('รหัส 6 หลัก')}
          <input
            ref={input}
            className="code-input"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            aria-invalid={Boolean(error)}
            aria-describedby="code-error code-hint"
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, ''))
              setError('')
            }}
          />
        </label>
        <p id="code-error" className="field-error" role="alert">
          {error}
        </p>
        <p id="code-hint" className="muted">
          {t`ในตัวอย่างนี้ใช้ ${DEMO_CODE}`}
        </p>
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            {t('ยกเลิก')}
          </button>
          <button type="submit" className="button primary">
            {t('ยืนยัน')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
