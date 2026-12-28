import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { getPublishedNames } from '../data/agents'
import { CALLER_KEY, getMetadataError, parsePhone } from '../data/outbound'
import type { MetadataRow } from '../data/outbound'
import { NavIcon } from './Icons'

const NO_ERRORS = { phone: '', agent: '', metadata: '' }

interface OutboundFormProps {
  /** เบอร์ที่ใช้โทรออก ว่างถ้ายังไม่มี */
  callerNumber: string
  /** เหตุผลที่กดโทรไม่ได้ ว่างคือโทรได้ */
  blockedReason: string
  onCall: (phone: string, agent: string) => void
}

export function OutboundForm({ callerNumber, blockedReason, onCall }: OutboundFormProps) {
  const [agents] = useState(getPublishedNames)
  const [phone, setPhone] = useState('')
  const [agent, setAgent] = useState('')
  const [rows, setRows] = useState<MetadataRow[]>([
    { id: 1, key: '', value: '' },
    { id: 2, key: '', value: '' },
  ])
  const [errors, setErrors] = useState(NO_ERRORS)
  const phoneInput = useRef<HTMLInputElement>(null)
  const agentInput = useRef<HTMLSelectElement>(null)

  const updateRow = (id: number, change: Partial<MetadataRow>) => {
    setRows(rows.map((row) => (row.id === id ? { ...row, ...change } : row)))
    setErrors({ ...errors, metadata: '' })
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (blockedReason) return
    const number = parsePhone(phone)
    const found = {
      phone: number ? '' : 'กรุณาใส่เบอร์ไทยให้ครบ เช่น 081 234 5678 หรือ +66 81 234 5678',
      agent: agent ? '' : 'กรุณาเลือก Agent ที่จะโทร',
      metadata: getMetadataError(rows),
    }
    setErrors(found)
    if (found.phone) phoneInput.current?.focus()
    else if (found.agent) agentInput.current?.focus()
    else if (!found.metadata) onCall(number, agent)
  }

  return (
    <form className="outbound-form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        เบอร์ปลายทาง
        <input
          ref={phoneInput}
          type="tel"
          placeholder="+66 8x xxx xxxx หรือ 08x xxx xxxx"
          value={phone}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby="phone-hint phone-error"
          onChange={(event) => {
            setPhone(event.target.value)
            setErrors({ ...errors, phone: '' })
          }}
        />
      </label>
      <p id="phone-hint" className="muted field-hint">
        รองรับ +66 และ 0 นำหน้า
      </p>
      <p id="phone-error" className="field-error" role="alert">
        {errors.phone}
      </p>

      <label className="field">
        Agent ที่โทร
        <select
          ref={agentInput}
          value={agent}
          aria-invalid={Boolean(errors.agent)}
          aria-describedby="agent-error"
          onChange={(event) => {
            setAgent(event.target.value)
            setErrors({ ...errors, agent: '' })
          }}
        >
          <option value="" disabled>
            เลือก agent
          </option>
          {agents.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <p id="agent-error" className="field-error" role="alert">
        {errors.agent}
      </p>

      <fieldset className="metadata" aria-describedby="metadata-error">
        <legend>ข้อมูลเพิ่มเติมให้ agent (metadata)</legend>
        {rows.map((row, index) => (
          <div key={row.id} className="metadata-row">
            <input
              type="text"
              aria-label={`key แถวที่ ${index + 1}`}
              placeholder="key"
              autoCapitalize="none"
              spellCheck={false}
              value={row.key}
              onChange={(event) => updateRow(row.id, { key: event.target.value })}
            />
            <input
              type="text"
              aria-label={`value แถวที่ ${index + 1}`}
              placeholder="value"
              value={row.value}
              onChange={(event) => updateRow(row.id, { value: event.target.value })}
            />
            <button
              type="button"
              className="side-toggle"
              aria-label={`ลบแถวที่ ${index + 1}`}
              onClick={() => {
                setRows(rows.filter((item) => item.id !== row.id))
                setErrors({ ...errors, metadata: '' })
              }}
            >
              <NavIcon name="close" />
            </button>
          </div>
        ))}
        <p id="metadata-error" className="field-error" role="alert">
          {errors.metadata}
        </p>
        <button
          type="button"
          className="text-button"
          onClick={() => setRows([...rows, { id: Math.max(0, ...rows.map((row) => row.id)) + 1, key: '', value: '' }])}
        >
          + เพิ่มข้อมูล
        </button>
        <p className="muted field-hint">
          ส่งเบอร์ผู้โทร ({CALLER_KEY}) {callerNumber} ให้อัตโนมัติ
        </p>
      </fieldset>

      <div className="row call-action">
        <button type="submit" className="button primary" disabled={Boolean(blockedReason)} aria-describedby="call-blocked">
          เริ่มโทร
        </button>
        <p id="call-blocked" className="blocked-reason">
          {blockedReason}
        </p>
      </div>
    </form>
  )
}
