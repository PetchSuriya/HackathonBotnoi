import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { getAgentLook, getAgentTone, getPublishedAgents } from '../data/agents'
import { CALLER_KEY, METADATA_HINTS, getMetadataError, parsePhone } from '../data/outbound'
import type { LiveCall, MetadataRow } from '../data/outbound'
import { NavIcon } from './Icons'
import { LiveCallScreen } from './LiveCallScreen'
import { RobotFigure } from './MiniRobot'
import { t } from '../i18n'

const NO_ERRORS = { phone: '', agent: '', metadata: '' }
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '0']

interface OutboundFormProps {
  /** เบอร์ที่ใช้โทรออก ว่างถ้ายังไม่มี */
  callerNumber: string
  /** เหตุผลที่กดโทรไม่ได้ ว่างคือโทรได้ */
  blockedReason: string
  /** สายที่กำลังโทรหรือเพิ่งจบ */
  live: LiveCall | null
  onCall: (phone: string, agent: string) => void
  onHangUp: () => void
  /** ปิดหน้าสรุปสาย กลับไปแป้นกดเบอร์ */
  onClose: () => void
}

/** โต๊ะโทรออก: เลือก Agent ทางซ้าย กดเบอร์และดูสายสดในมือถือทางขวา */
export function OutboundForm({ callerNumber, blockedReason, live, onCall, onHangUp, onClose }: OutboundFormProps) {
  const [agents] = useState(getPublishedAgents)
  const [phone, setPhone] = useState('')
  const [agentName, setAgentName] = useState(() => live?.agent ?? agents[0]?.name ?? '')
  const [rows, setRows] = useState<MetadataRow[]>([])
  const [errors, setErrors] = useState(NO_ERRORS)
  const phoneInput = useRef<HTMLInputElement>(null)
  const newRow = useRef<HTMLInputElement>(null)
  const number = parsePhone(phone)
  const agent = agents.find((item) => item.name === agentName)
  const caller = agents.find((item) => item.name === live?.agent)

  // เพิ่มแถวแล้วพิมพ์ต่อได้เลย
  useEffect(() => newRow.current?.focus(), [rows.length])

  const changePhone = (value: string) => {
    setPhone(value)
    setErrors({ ...errors, phone: '' })
  }
  const changeRows = (next: MetadataRow[]) => {
    setRows(next)
    setErrors({ ...errors, metadata: '' })
  }
  const updateRow = (id: number, change: Partial<MetadataRow>) => changeRows(rows.map((row) => (row.id === id ? { ...row, ...change } : row)))
  const addRow = (key: string) => changeRows([...rows, { id: Math.max(0, ...rows.map((row) => row.id)) + 1, key, value: '' }])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (blockedReason) return
    const found = {
      phone: number ? '' : t('กรุณาใส่เบอร์ไทยให้ครบ เช่น 081 234 5678'),
      agent: agentName ? '' : t('ยังไม่มี Agent ที่เผยแพร่แล้ว'),
      metadata: getMetadataError(rows),
    }
    setErrors(found)
    if (found.phone) phoneInput.current?.focus()
    else if (!found.agent && !found.metadata) onCall(number, agentName)
  }

  return (
    <form className="dial-form" onSubmit={handleSubmit} noValidate>
      <div className="dial-setup">
        <fieldset className="dial-agents" data-tour="call-agent" disabled={Boolean(live && !live.result)}>
          <legend>{t('ให้ใครโทร')}</legend>
          {agents.map((item) => (
            <label key={item.id} className={`dial-agent ${getAgentTone(item.id)}`}>
              <input type="radio" name="agent" className="visually-hidden" checked={item.name === agentName} onChange={() => setAgentName(item.name)} />
              <span className="dial-face">
                <RobotFigure look={getAgentLook(item)} />
              </span>
              <span>
                <strong>{item.name}</strong>
                <span className="muted">{item.description || t('ยังไม่มีคำอธิบาย')}</span>
              </span>
              <NavIcon name="check" />
            </label>
          ))}
          {!agents.length && (
            <p className="muted">
              {t('ต้องมี Agent ที่เผยแพร่แล้วก่อนจึงจะโทรได้ ')}
              <a className="crumb" href="/agents.html">
                {t('ไปหน้า Agents →')}
              </a>
            </p>
          )}
        </fieldset>
        <p className="field-error" role="alert">
          {errors.agent}
        </p>
        {agent?.greeting && (
          <blockquote className="dial-greeting">
            <span className="muted">{t('ประโยคแรกที่ลูกค้าจะได้ยิน')}</span>
            {agent.greeting}
          </blockquote>
        )}

        <fieldset className="metadata" aria-describedby="metadata-hint metadata-error">
          <legend>
            {t('บอกอะไรให้ Agent รู้ก่อนโทร')} <span className="muted">{t('(ไม่บังคับ)')}</span>
          </legend>
          <p id="metadata-hint" className="muted field-hint">
            {t`เช่น ชื่อลูกค้า Agent จะได้เรียกถูก ส่วนเบอร์ผู้โทรระบบส่งให้เอง (${CALLER_KEY})`}
          </p>
          {rows.map((row, index) => (
            <div key={row.id} className="metadata-row">
              <input
                ref={index === rows.length - 1 && !row.key ? newRow : undefined}
                type="text"
                aria-label={t`key แถวที่ ${index + 1}`}
                placeholder={t('ชื่อข้อมูล (key)')}
                autoCapitalize="none"
                spellCheck={false}
                value={row.key}
                onChange={(event) => updateRow(row.id, { key: event.target.value })}
              />
              <input
                ref={index === rows.length - 1 && row.key ? newRow : undefined}
                type="text"
                aria-label={t`value แถวที่ ${index + 1}`}
                placeholder={METADATA_HINTS.find((hint) => hint.key === row.key)?.example ?? t('ค่า (value)')}
                value={row.value}
                onChange={(event) => updateRow(row.id, { value: event.target.value })}
              />
              <button type="button" className="side-toggle" aria-label={t`ลบแถวที่ ${index + 1}`} onClick={() => changeRows(rows.filter((item) => item.id !== row.id))}>
                <NavIcon name="close" />
              </button>
            </div>
          ))}
          <p id="metadata-error" className="field-error" role="alert">
            {errors.metadata}
          </p>
          <div className="dial-chips">
            {METADATA_HINTS.filter((hint) => !rows.some((row) => row.key === hint.key)).map((hint) => (
              <button key={hint.key} type="button" onClick={() => addRow(hint.key)}>
                + {hint.label}
              </button>
            ))}
            <button type="button" onClick={() => addRow('')}>
              {t('+ อื่น ๆ')}
            </button>
          </div>
        </fieldset>
      </div>

      <div className={`dial-stage ${live && !live.result ? 'on-call' : ''}`}>
        <div className="dial-phone">
          {live ? (
            <LiveCallScreen
              call={live}
              greeting={caller?.greeting ?? ''}
              look={caller && getAgentLook(caller)}
              onHangUp={onHangUp}
              onClose={() => {
                // คนถัดไปเป็นคนละคน ข้อมูลของลูกค้าเดิมต้องไม่ติดไปด้วย
                setPhone('')
                setRows([])
                setErrors(NO_ERRORS)
                onClose()
              }}
            />
          ) : (
            <>
              <p className="dial-from">{callerNumber ? t`โทรจาก ${callerNumber}` : t('ยังไม่มีเบอร์โทรออก')}</p>
              <label className="dial-number" data-tour="call-phone">
                <span className="visually-hidden">{t('เบอร์ปลายทาง')}</span>
                <input
                  ref={phoneInput}
                  type="tel"
                  autoComplete="off"
                  placeholder="08x xxx xxxx"
                  value={phone}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby="phone-hint phone-error"
                  onChange={(event) => changePhone(event.target.value)}
                />
              </label>
              <p id="phone-hint" className={number ? 'dial-hint ready' : 'dial-hint'}>
                {number ? t('✓ เบอร์ครบแล้ว') : errors.phone ? '' : t('พิมพ์หรือกดเบอร์ลูกค้า')}
              </p>
              <p id="phone-error" className="field-error" role="alert">
                {errors.phone}
              </p>
              <div className="dial-keys">
                {KEYS.map((key) => (
                  <button key={key} type="button" onClick={() => phone.length < 16 && changePhone(phone + key)}>
                    {key}
                  </button>
                ))}
                <button type="button" aria-label={t('ลบตัวสุดท้าย')} disabled={!phone} onClick={() => changePhone(phone.slice(0, -1))}>
                  ⌫
                </button>
              </div>
              <button type="submit" className="button primary dial-call" data-tour="call-start" disabled={Boolean(blockedReason)} aria-describedby="call-blocked">
                <NavIcon name="phone" />
                {t('เริ่มโทร')}
              </button>
              <p id="call-blocked" className="blocked-reason">
                {blockedReason}
              </p>
            </>
          )}
        </div>
      </div>
    </form>
  )
}
