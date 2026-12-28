import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { createDemoKey } from '../data/developers'
import type { ApiKey } from '../data/developers'
import { CopyButton } from './CopyButton'
import { DeleteDialog } from './DeleteDialog'
import { Dialog } from './Dialog'

function CreateKeyDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, key: string) => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [newKey, setNewKey] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('กรุณาตั้งชื่อ key เพื่อให้รู้ว่าใช้ที่ไหน')
      input.current?.focus()
      return
    }
    const key = createDemoKey()
    setNewKey(key)
    onCreate(name.trim(), key)
  }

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
          <button type="button" className="button" onClick={onClose}>
            ยกเลิก
          </button>
          <button type="submit" className="button primary">
            สร้าง key
          </button>
        </div>
      </form>
    </Dialog>
  )
}

interface ApiKeysProps {
  keys: ApiKey[]
  onChange: (keys: ApiKey[]) => void
}

export function ApiKeys({ keys, onChange }: ApiKeysProps) {
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<ApiKey | null>(null)
  const createButton = useRef<HTMLButtonElement>(null)
  const focusCreateButton = () => requestAnimationFrame(() => createButton.current?.focus())

  return (
    <section aria-labelledby="keys-heading">
      <div className="row between dev-head">
        <h2 id="keys-heading">API Keys</h2>
        <button ref={createButton} type="button" className="button primary" onClick={() => setCreating(true)}>
          + สร้าง API key
        </button>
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
        <p className="muted set-empty">ยังไม่มี API key สร้างอันแรกเพื่อเริ่มเรียก API</p>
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
      {deleting && (
        <DeleteDialog
          name={deleting.name}
          confirmLabel="ลบ key"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onChange(keys.filter((key) => key !== deleting))
            setDeleting(null)
            focusCreateButton()
          }}
        >
          ระบบที่ใช้ key นี้จะเรียก API ไม่ได้ทันที
        </DeleteDialog>
      )}
    </section>
  )
}
