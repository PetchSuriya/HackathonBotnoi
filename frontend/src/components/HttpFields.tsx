import { useState } from 'react'
import { AUTH_TYPES, METHODS } from '../data/tools'
import type { AuthType, HeaderRow, ToolErrors, ToolValues } from '../data/tools'
import { NavIcon } from './Icons'
import type { Mode } from './Sidebar'

interface HttpFieldsProps {
  mode: Mode
  values: ToolValues
  secret: string
  errors: ToolErrors
  onChange: (change: Partial<ToolValues>) => void
  onSecretChange: (secret: string) => void
}

/** การเรียก API: URL การยืนยันตัวตน headers และเวลารอ */
export function HttpFields({ mode, values, secret, errors, onChange, onSecretChange }: HttpFieldsProps) {
  const { auth, headers } = values
  const [moreOpen, setMoreOpen] = useState(headers.length > 0)
  const authType = AUTH_TYPES.find((item) => item.id === auth.type) ?? AUTH_TYPES[0]
  const updateHeader = (id: string, change: Partial<HeaderRow>) => onChange({ headers: headers.map((row) => (row.id === id ? { ...row, ...change } : row)) })

  return (
    <>
      <h3>การเรียก API</h3>
      <div className="endpoint">
        <label className="field">
          Method
          <select value={values.method} onChange={(event) => onChange({ method: event.target.value })}>
            {METHODS.map((method) => (
              <option key={method}>{method}</option>
            ))}
          </select>
        </label>
        <label className="field">
          URL
          <input
            type="url"
            placeholder="https://api.example.com/orders/{id}"
            value={values.target}
            aria-invalid={Boolean(errors.target)}
            aria-describedby="tool-target-error"
            onChange={(event) => onChange({ target: event.target.value })}
          />
        </label>
      </div>
      <p id="tool-target-error" className="field-error" role="alert">
        {errors.target}
      </p>

      <label className="field">
        การยืนยันตัวตน (Auth)
        <select
          value={auth.type}
          onChange={(event) => {
            onChange({ auth: { ...auth, type: event.target.value as AuthType, hasSecret: false } })
            onSecretChange('')
          }}
        >
          {AUTH_TYPES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      {auth.type !== 'none' && (
        <>
          <div className="field-pair">
            {auth.type === 'apiKey' && (
              <label className="field">
                ชื่อ header
                <input
                  type="text"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={auth.header}
                  aria-invalid={Boolean(errors.authHeader)}
                  aria-describedby="tool-auth-error"
                  onChange={(event) => onChange({ auth: { ...auth, header: event.target.value } })}
                />
              </label>
            )}
            {auth.type === 'basic' && (
              <label className="field">
                ชื่อผู้ใช้
                <input
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={auth.username}
                  aria-invalid={Boolean(errors.username)}
                  aria-describedby="tool-auth-error"
                  onChange={(event) => onChange({ auth: { ...auth, username: event.target.value } })}
                />
              </label>
            )}
            <label className="field">
              {authType.secretLabel}
              <input
                type="password"
                autoComplete="new-password"
                placeholder={auth.hasSecret ? 'ตั้งไว้แล้ว เว้นว่างถ้าไม่เปลี่ยน' : ''}
                value={secret}
                aria-invalid={Boolean(errors.secret)}
                aria-describedby="tool-auth-error"
                onChange={(event) => onSecretChange(event.target.value)}
              />
            </label>
          </div>
          <p id="tool-auth-error" className="field-error" role="alert">
            {[errors.authHeader, errors.username, errors.secret].filter(Boolean).join(' · ')}
          </p>
        </>
      )}

      <details className="more-settings" open={moreOpen || Boolean(errors.headers || errors.timeout)} onToggle={(event) => setMoreOpen(event.currentTarget.open)}>
        <summary>ตั้งค่าเพิ่ม: Headers และเวลารอ</summary>
        <fieldset className="metadata" aria-describedby="tool-headers-hint tool-headers-error">
          <legend>Headers</legend>
          <p id="tool-headers-hint" className="muted field-hint">
            ส่งไปทุกครั้งที่เรียก ทุกคนที่แก้ Tool นี้ได้จะเห็นค่า ถ้าเป็นรหัสลับให้ใส่ที่การยืนยันตัวตน
          </p>
          {headers.map((row, index) => (
            <div key={row.id} className="metadata-row">
              <input
                type="text"
                aria-label={`ชื่อ header ที่ ${index + 1}`}
                aria-invalid={Boolean(errors.headers)}
                placeholder="ชื่อ"
                autoCapitalize="none"
                spellCheck={false}
                value={row.name}
                onChange={(event) => updateHeader(row.id, { name: event.target.value })}
              />
              <input
                type="text"
                aria-label={`ค่า header ที่ ${index + 1}`}
                placeholder="ค่า"
                value={row.value}
                onChange={(event) => updateHeader(row.id, { value: event.target.value })}
              />
              <button
                type="button"
                className="side-toggle"
                aria-label={`ลบ header ที่ ${index + 1}`}
                onClick={() => onChange({ headers: headers.filter((item) => item.id !== row.id) })}
              >
                <NavIcon name="close" />
              </button>
            </div>
          ))}
          <p id="tool-headers-error" className="field-error" role="alert">
            {errors.headers}
          </p>
          <button type="button" className="text-button" onClick={() => onChange({ headers: [...headers, { id: crypto.randomUUID(), name: '', value: '' }] })}>
            + เพิ่ม header
          </button>
        </fieldset>

        <label className="field timeout">
          รอคำตอบไม่เกิน (วินาที)
          <input
            type="text"
            inputMode="numeric"
            value={values.timeout}
            aria-invalid={Boolean(errors.timeout)}
            aria-describedby="tool-timeout-hint tool-timeout-error"
            onChange={(event) => onChange({ timeout: event.target.value })}
          />
        </label>
        <p id="tool-timeout-hint" className="muted field-hint">
          {mode === 'chat' ? 'ลูกค้าต้องรอคำตอบในแชทระหว่างนี้' : 'ลูกค้าต้องรอในสายระหว่างนี้'}
        </p>
        <p id="tool-timeout-error" className="field-error" role="alert">
          {errors.timeout}
        </p>
      </details>
    </>
  )
}
