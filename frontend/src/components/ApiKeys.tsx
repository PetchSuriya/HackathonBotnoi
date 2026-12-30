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
    <div className="key-page">
      <section aria-labelledby="keys-heading">
        <div className="row between dev-head">
          <div>
            <h2 id="keys-heading">API key ของคุณ</h2>
            <p className="muted">เหมือนกุญแจบ้าน ระบบของคุณใช้ยืนยันตัวตนทุกครั้งที่เรียก API</p>
          </div>
          {keys.length > 0 && createKeyButton}
        </div>
        {keys.length ? (
          <ul className="key-cards">
            {keys.map((key) => (
              <li key={key.id}>
                <span className="key-shape" aria-hidden="true">
                  <NavIcon name="key" />
                </span>
                <h3>{key.name}</h3>
                <code>
                  {key.prefix}
                  <span aria-hidden="true">••••••••</span>
                </code>
                <p className="muted">
                  สร้าง {key.created} · {key.lastUsed ? `ใช้ล่าสุด ${key.lastUsed}` : 'ยังไม่เคยใช้'}
                </p>
                <div className="row">
                  <button type="button" className="text-button" aria-label={`แก้ไข ${key.name}`} onClick={() => setEditing(key)}>
                    แก้ไข
                  </button>
                  <button type="button" className="text-button" aria-label={`ลบ ${key.name}`} onClick={() => setDeleting(key)}>
                    ลบ
                  </button>
                </div>
              </li>
            ))}
          </ul>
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

      <section className="key-others" aria-labelledby="other-heading">
        <h2 id="other-heading">คล้ายกันแต่ใช้คนละงาน</h2>
        <ul>
          <li>
            <h3>Connector API key</h3>
            <p>ให้ระบบอื่นเรียกเข้ามาหา BOTNOI</p>
          </li>
          <li className="key-token">
            <h3>
              Access token <span className="tag">หมดอายุ {ACCESS_TOKEN.expires}</span>
            </h3>
            <p>ใช้เข้าสู่ระบบหน้านี้ชั่วคราว ต่ออายุให้เองระหว่างใช้งาน ยกเลิกเองไม่ได้ ถ้าจะเชื่อมโค้ดของคุณให้สร้าง API key แทน</p>
            <p className="blocked-reason">เก็บเป็นความลับเหมือนรหัสผ่าน ใครมี token นี้ก็ทำทุกอย่างแทนคุณได้</p>
            <CopyButton text={ACCESS_TOKEN.value} subject="Access token" />
          </li>
        </ul>
      </section>
    </div>
  )
}
