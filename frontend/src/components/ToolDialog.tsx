import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { METHODS } from '../data/tools'
import type { ToolKind, ToolValues } from '../data/tools'
import { Dialog } from './Dialog'

const isHttpsUrl = (value: string) => URL.canParse(value) && new URL(value).protocol === 'https:'

function getErrors(kind: ToolKind, values: ToolValues, existingNames: string[]) {
  const errors = { name: '', target: '' }
  if (!values.name) errors.name = 'กรุณาตั้งชื่อ Tool'
  else if (existingNames.includes(values.name)) errors.name = 'มี Tool ชื่อนี้แล้ว ลองใช้ชื่ออื่น'
  if (kind === 'api' && !/^\/\S+$/.test(values.target)) errors.target = 'Path ต้องขึ้นต้นด้วย / และไม่มีช่องว่าง เช่น /orders/{id}'
  if (kind === 'mcp' && !isHttpsUrl(values.target)) errors.target = 'กรุณาใส่ที่อยู่เซิร์ฟเวอร์ที่ขึ้นต้นด้วย https://'
  return errors
}

interface ToolDialogProps {
  title: string
  kind: ToolKind
  initial: ToolValues
  existingNames: string[]
  onCancel: () => void
  onSave: (values: ToolValues) => void
}

export function ToolDialog({ title, kind, initial, existingNames, onCancel, onSave }: ToolDialogProps) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({ name: '', target: '' })
  const nameInput = useRef<HTMLInputElement>(null)
  const targetInput = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = { ...values, name: values.name.trim(), target: values.target.trim() }
    const found = getErrors(kind, trimmed, existingNames)
    setErrors(found)
    if (found.name) nameInput.current?.focus()
    else if (found.target) targetInput.current?.focus()
    else onSave(trimmed)
  }

  return (
    <Dialog title={title} onClose={onCancel}>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          ชื่อ Tool
          <input
            ref={nameInput}
            type="text"
            placeholder={kind === 'api' ? 'เช่น เช็กสถานะออร์เดอร์' : 'เช่น ระบบคลังสินค้า'}
            maxLength={60}
            value={values.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby="tool-name-error"
            onChange={(event) => {
              setValues({ ...values, name: event.target.value })
              setErrors({ ...errors, name: '' })
            }}
          />
        </label>
        <p id="tool-name-error" className="field-error" role="alert">
          {errors.name}
        </p>

        <div className={kind === 'api' ? 'endpoint' : undefined}>
          {kind === 'api' && (
            <label className="field">
              Method
              <select value={values.method} onChange={(event) => setValues({ ...values, method: event.target.value })}>
                {METHODS.map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </select>
            </label>
          )}
          <label className="field">
            {kind === 'api' ? 'Path' : 'ที่อยู่เซิร์ฟเวอร์'}
            <input
              ref={targetInput}
              type={kind === 'api' ? 'text' : 'url'}
              placeholder={kind === 'api' ? '/orders/{id}' : 'https://example.com/mcp'}
              autoCapitalize="none"
              spellCheck={false}
              value={values.target}
              aria-invalid={Boolean(errors.target)}
              aria-describedby="tool-target-error"
              onChange={(event) => {
                setValues({ ...values, target: event.target.value })
                setErrors({ ...errors, target: '' })
              }}
            />
          </label>
        </div>
        <p id="tool-target-error" className="field-error" role="alert">
          {errors.target}
        </p>

        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            ยกเลิก
          </button>
          <button type="submit" className="button primary">
            บันทึก
          </button>
        </div>
      </form>
    </Dialog>
  )
}
