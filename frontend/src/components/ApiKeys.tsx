import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ACCESS_TOKEN, createDemoKey } from '../data/developers'
import type { ApiKey } from '../data/developers'
import { CopyButton } from './CopyButton'
import { DeleteDialog } from './DeleteDialog'
import { Dialog } from './Dialog'
import { NavIcon } from './Icons'

interface KeyFormProps {
  initialName?: string
  submitLabel: string
  onCancel: () => void
  onSubmit: (name: string) => void
}

function KeyForm({ initialName = '', submitLabel, onCancel, onSubmit }: KeyFormProps) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (name.trim()) {
      onSubmit(name.trim())
      return
    }
    setError('กรุณาตั้งชื่อ key เพื่อให้รู้ว่าใช้ที่ไหน')
    input.current?.focus()
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label className="field">
        ชื่อ key
        <input
          ref={input}
          type="text"
          placeholder="เช่น เซิร์ฟเวอร์หลัก"
          maxLength={60}
          value={name}
          aria-invalid={Boolean(error)}
          aria-describedby="key-name-error"
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
        />
      </label>
      <p id="key-name-error" className="field-error" role="alert">
        {error}
      </p>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={onCancel}>
          ยกเลิก
        </button>
        <button type="submit" className="button primary">
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

function CreateKeyDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, key: string) => void }) {
  const [newKey, setNewKey] = useState('')

  if (newKey) {
    return (
      <Dialog key="created" title="คัดลอก key เก็บไว้ตอนนี้" onClose={onClose}>
        <p>key จะแสดงครั้งเดียว ปิดหน้าต่างนี้แล้วจะดูซ้ำไม่ได้</p>
        <div className="new-key">
          <code>{newKey}</code>
          <CopyButton text={newKey} subject="API key" />
        </div>
        <p className="muted">นี่คือ key จำลอง ใช้กับระบบจริงไม่ได้</p>
        <div className="dialog-actions">
          <button type="button" className="button primary" onClick={onClose}>
            เก็บไว้แล้ว
          </button>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog key="form" title="สร้าง API key" onClose={onClose}>
      <KeyForm
        submitLabel="สร้าง key"
        onCancel={onClose}
        onSubmit={(name) => {
          const key = createDemoKey()
          setNewKey(key)
          onCreate(name, key)
        }}
      />
    </Dialog>
  )
}

interface ApiKeysProps {
  keys: ApiKey[]
  onChange: (keys: ApiKey[]) => void
  notify: (message: string) => void
}

export function ApiKeys({ keys, onChange, notify }: ApiKeysProps) {
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<ApiKey | null>(null)
  const [deleting, setDeleting] = useState<ApiKey | null>(null)
  const createButton = useRef<HTMLButtonElement>(null)
  const focusCreateButton = () => requestAnimationFrame(() => createButton.current?.focus())

  const createKeyButton = (
    <button ref={createButton} type="button" className="button primary" onClick={() => setCreating(true)}>
      + สร้าง API key
    </button>
  )

  return (
    <>
      <section aria-labelledby="keys-heading">
        <div className="row between dev-head">
          <div>
            <h2 id="keys-heading">Developer keys</h2>
            <p className="muted">ใช้ในระบบของคุณเพื่อเรียก BOTNOI API</p>
          </div>
          {keys.length > 0 && createKeyButton}
        </div>
        {keys.length ? (
          <table className="data-table tool-table">
            <caption className="visually-hidden">API Keys</caption>
            <thead>
              <tr>
                <th scope="col">ชื่อ</th>
                <th scope="col">Key</th>
                <th scope="col" className="wide-only">สร้างเมื่อ</th>
                <th scope="col" className="wide-only">ใช้ล่าสุด</th>
                <th scope="col">
                  <span className="visually-hidden">การจัดการ</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id}>
                  <th scope="row">{key.name}</th>
                  <td>
                    <code>{key.prefix}…</code>
                  </td>
                  <td className="wide-only">{key.created}</td>
                  <td className="wide-only">{key.lastUsed || '–'}</td>
                  <td>
                    <div className="tool-actions">
                      <button type="button" className="text-button" aria-label={`แก้ไข ${key.name}`} onClick={() => setEditing(key)}>
                        แก้ไข
                      </button>
                      <button type="button" className="text-button" aria-label={`ลบ ${key.name}`} onClick={() => setDeleting(key)}>
                        ลบ
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="tool-empty">
            <span className="empty-icon">
              <NavIcon name="key" />
            </span>
            <h2>ยังไม่มี API key</h2>
            <p className="muted">สร้าง key เพื่อเรียก API จากระบบของคุณ ทุกครั้งที่เรียกจะขึ้นใน Request Log</p>
            {createKeyButton}
          </div>
        )}

        {creating && (
          <CreateKeyDialog
            onClose={() => {
              setCreating(false)
              focusCreateButton()
            }}
            onCreate={(name, key) =>
              onChange([...keys, { id: crypto.randomUUID(), name, prefix: key.slice(0, 9), created: 'วันนี้', lastUsed: '' }])
            }
          />
        )}
        {editing && (
          <Dialog title="รายละเอียด API key" onClose={() => setEditing(null)}>
            <dl className="key-details">
              <div>
                <dt>Key</dt>
                <dd>
                  <code>{editing.prefix}…</code> ดู key เต็มซ้ำไม่ได้
                </dd>
              </div>
              <div>
                <dt>สร้างเมื่อ</dt>
                <dd>{editing.created}</dd>
              </div>
              <div>
                <dt>ใช้ล่าสุด</dt>
                <dd>{editing.lastUsed || 'ยังไม่เคยใช้'}</dd>
              </div>
            </dl>
            <KeyForm
              initialName={editing.name}
              submitLabel="บันทึก"
              onCancel={() => setEditing(null)}
              onSubmit={(name) => {
                onChange(keys.map((key) => (key.id === editing.id ? { ...key, name } : key)))
                setEditing(null)
                notify(`บันทึก “${name}” แล้ว`)
              }}
            />
          </Dialog>
        )}
        {deleting && (
          <DeleteDialog
            name={deleting.name}
            confirmLabel="ลบ key"
            onCancel={() => setDeleting(null)}
            onConfirm={() => {
              onChange(keys.filter((key) => key !== deleting))
              setDeleting(null)
              notify(`ลบ “${deleting.name}” แล้ว`)
              focusCreateButton()
            }}
          >
            ระบบที่ใช้ key นี้จะเรียก API ไม่ได้ทันที
          </DeleteDialog>
        )}
      </section>

      <section className="other-credentials" aria-labelledby="other-heading">
        <h2 id="other-heading">Credential อื่น</h2>
        <p className="muted">ไม่ใช่ developer key อย่านำไปใส่ในโค้ดของคุณ</p>
        <div className="dev-credentials">
          <div className="row between">
            <h3>Access token</h3>
            <span className="tag">หมดอายุ {ACCESS_TOKEN.expires}</span>
          </div>
          <p>
            token ที่ใช้เข้าสู่ระบบหน้านี้ ต่ออายุให้เองระหว่างที่ยังเข้าสู่ระบบอยู่ และยกเลิกเองไม่ได้ ถ้าคัดลอกไป จะใช้ได้จนถึงเวลาหมดอายุ
          </p>
          <p className="blocked-reason">เก็บเป็นความลับเหมือนรหัสผ่าน ใครมี token นี้ก็ทำทุกอย่างแทนคุณได้</p>
          <div className="row between">
            <p className="muted">ถ้าจะเชื่อมระบบหรือโค้ดของคุณ ให้สร้าง API key แทน</p>
            <CopyButton text={ACCESS_TOKEN.value} subject="Access token" />
          </div>
        </div>
      </section>
    </>
  )
}
