import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { INVITE_ROLES } from '../data/members'
import type { Role } from '../data/members'
import { ChoiceGroup } from './ChoiceGroup'
import { Dialog } from './Dialog'
import { t } from '../i18n'

interface InviteMemberDialogProps {
  /** อีเมลของสมาชิกและคำเชิญที่มีอยู่แล้ว */
  existingEmails: string[]
  onCancel: () => void
  onInvite: (email: string, role: Role) => void
}

export function InviteMemberDialog({ existingEmails, onCancel, onInvite }: InviteMemberDialogProps) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('Member')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const address = email.trim().toLowerCase()
    const problem = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
      ? t('กรุณาใส่อีเมลให้ถูกต้อง เช่น name@company.com')
      : existingEmails.includes(address)
        ? t('อีเมลนี้เป็นสมาชิกหรือได้รับคำเชิญแล้ว')
        : ''
    if (!problem) return onInvite(address, role)
    setError(problem)
    input.current?.focus()
  }

  return (
    <Dialog title={t('เชิญสมาชิกทางอีเมล')} onClose={onCancel}>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          {t('อีเมล')}
          <input
            ref={input}
            type="email"
            placeholder="name@company.com"
            maxLength={254}
            value={email}
            aria-invalid={Boolean(error)}
            aria-describedby="invite-error"
            onChange={(event) => {
              setEmail(event.target.value)
              setError('')
            }}
          />
        </label>
        <p id="invite-error" className="field-error" role="alert">
          {error}
        </p>
        <p className="field invite-role">{t('บทบาท')}</p>
        <ChoiceGroup
          label={t('บทบาท')}
          options={INVITE_ROLES.map((item) => ({ id: item, label: item }))}
          value={role}
          onChange={(id) => setRole(id as Role)}
        />
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            {t('ยกเลิก')}
          </button>
          <button type="submit" className="button primary">
            {t('ส่งคำเชิญ')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
