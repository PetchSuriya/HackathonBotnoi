import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { getPublishedNames } from '../data/agents'
import { isLive, loadChatAgents } from '../data/chatbots'
import {
  EMPTY_TOOL,
  FIELD_STEPS,
  STEP_LABELS,
  TOOL_TYPES,
  cleanTool,
  createParameter,
  fromSchema,
  getMissingParameters,
  getSteps,
  getToolErrors,
  toSchema,
} from '../data/tools'
import type { ToolErrors, ToolField, ToolStep, ToolValues } from '../data/tools'
import { FormDrawer } from './FormDrawer'
import { FormSteps } from './FormSteps'
import { HttpFields } from './HttpFields'
import type { Mode } from './Sidebar'
import { ToolParameters } from './ToolParameters'
import { ToolReview } from './ToolReview'

const FORM_ID = 'tool-form'
/** ช่องที่แก้แล้วให้ล้างข้อความเตือนของส่วนไหน */
const FIELD_ERRORS: Partial<Record<keyof ToolValues, ToolField[]>> = {
  name: ['name'],
  // ชื่อใน { } ของ URL มีผลกับพารามิเตอร์ด้วย
  target: ['target', 'parameters'],
  auth: ['authHeader', 'username', 'secret'],
  headers: ['headers'],
  timeout: ['timeout'],
  parameters: ['parameters'],
  agents: ['agents'],
}

interface ToolFormProps {
  mode: Mode
  title: string
  isNew: boolean
  initial: ToolValues
  existingNames: string[]
  onClose: () => void
  onSave: (values: ToolValues) => void
}

/** ฟอร์ม Tool แบ่งเป็นขั้นตามประเภท ส่วน MCP มีไม่กี่ช่องจึงอยู่หน้าเดียว */
export function ToolForm({ mode, title, isNew, initial, existingNames, onClose, onSave }: ToolFormProps) {
  // รวม Agent ที่เลือกไว้แล้วจากอีกฝั่งด้วย บันทึกแล้วจะได้ไม่หลุด
  const [agentNames] = useState(() => {
    const ready = mode === 'chat' ? loadChatAgents().filter(isLive).map((bot) => bot.name) : getPublishedNames()
    return [...new Set([...ready, ...initial.agents])]
  })
  const [values, setValues] = useState(initial)
  /** รหัสที่พิมพ์ใหม่ ไม่ส่งออกไปนอกฟอร์ม */
  const [secret, setSecret] = useState('')
  /** ข้อความ JSON Schema ระหว่างแก้แบบ JSON, null คือแก้แบบฟอร์ม */
  const [schema, setSchema] = useState<string | null>(null)
  const [schemaEdited, setSchemaEdited] = useState(false)
  /** ข้อความเตือนที่แสดงอยู่ */
  const [errors, setErrors] = useState<ToolErrors>({})
  const [step, setStep] = useState<ToolStep>('basics')
  const [visited, setVisited] = useState<ToolStep[]>(isNew ? ['basics'] : getSteps(initial.kind))
  const body = useRef<HTMLDivElement>(null)

  const { kind } = values
  const steps = getSteps(kind)
  const position = steps.indexOf(step)
  const isLast = position === steps.length - 1

  const parsed = schema !== null && kind === 'http' ? fromSchema(schema) : null
  const cleaned = cleanTool(parsed && 'parameters' in parsed ? { ...values, parameters: parsed.parameters } : values)
  const found = getToolErrors(cleaned, secret, existingNames)
  if (parsed && 'error' in parsed) found.parameters = parsed.error
  const issues = Object.entries(found).map(([field, text]) => ({ step: FIELD_STEPS[field as ToolField], text }))
  const isComplete = (item: ToolStep) => item !== 'review' && visited.includes(item) && !issues.some((issue) => issue.step === item)
  const missing = schema === null ? getMissingParameters(values) : []

  const change = (next: Partial<ToolValues>) => {
    setValues((current) => ({ ...current, ...next }))
    const cleared = (Object.keys(next) as (keyof ToolValues)[]).flatMap((key) => FIELD_ERRORS[key] ?? [])
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => !cleared.includes(field as ToolField))))
  }

  const showErrors = (next: ToolErrors) => {
    setErrors(next)
    requestAnimationFrame(() => {
      const input = body.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
      // บางข้อความไม่มีช่องให้โฟกัส เช่น ยังไม่มีพารามิเตอร์เลย
      if (input) input.focus()
      else body.current?.querySelector('.field-error:not(:empty)')?.scrollIntoView({ block: 'center' })
    })
  }

  const goTo = (next: ToolStep) => {
    setStep(next)
    setVisited((current) => [...new Set([...current, next])])
    setErrors({})
    body.current?.scrollTo(0, 0)
    body.current?.focus()
  }
  /** ไปยังขั้นที่มีปัญหา พร้อมบอกว่าต้องแก้อะไร */
  const goFix = (next: ToolStep) => {
    goTo(next)
    showErrors(found)
  }

  const toggleSchema = () => {
    if (schema === null) setSchema(toSchema(values.parameters))
    else if (parsed && 'error' in parsed) showErrors({ parameters: parsed.error })
    else {
      if (parsed) change({ parameters: parsed.parameters })
      setSchema(null)
    }
  }

  const save = () => {
    if (issues.length) {
      goFix(steps.length > 1 ? issues[0].step : step)
      return
    }
    // เก็บเฉพาะค่าที่ประเภทนี้ใช้จริง
    onSave({
      ...EMPTY_TOOL,
      kind,
      name: cleaned.name,
      description: cleaned.description,
      ...(kind === 'http' && {
        method: cleaned.method,
        target: cleaned.target,
        auth: { ...cleaned.auth, hasSecret: cleaned.auth.type !== 'none' },
        headers: cleaned.headers,
        timeout: cleaned.timeout,
      }),
      ...(kind === 'mcp' && { target: cleaned.target }),
      ...((kind === 'http' || kind === 'relay') && { parameters: cleaned.parameters }),
      ...(kind === 'handoff' && { agents: cleaned.agents }),
    })
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isLast) save()
    else if (issues.some((issue) => issue.step === step)) showErrors(found)
    else goTo(steps[position + 1])
  }

  const saveLabel = isNew ? 'เพิ่ม Tool' : 'บันทึก'

  return (
    <FormDrawer
      title={title}
      isDirty={values !== initial || secret !== '' || schemaEdited}
      bodyLabel={steps.length > 1 ? `ขั้นที่ ${position + 1} จาก ${steps.length}: ${STEP_LABELS[step]}` : 'ข้อมูล Tool'}
      bodyRef={body}
      onClose={onClose}
      header={
        steps.length > 1 && (
          <FormSteps
            labels={steps.map((item) => STEP_LABELS[item])}
            current={position}
            isComplete={(index) => isComplete(steps[index])}
            onSelect={(index) => goTo(steps[index])}
          />
        )
      }
      footer={(close) => (
        <>
          <button type="button" className="button foot-back" onClick={() => (position === 0 ? close() : goTo(steps[position - 1]))}>
            {position === 0 ? 'ยกเลิก' : 'ย้อนกลับ'}
          </button>
          {!isLast && (
            <button type="submit" form={FORM_ID} className={isNew ? 'button primary' : 'button'}>
              ถัดไป
            </button>
          )}
          {/* ตอนแก้ไขบันทึกได้จากทุกขั้น */}
          {(isLast || !isNew) && (
            <button type="button" className="button primary" disabled={step === 'review' && issues.length > 0} onClick={save}>
              {saveLabel}
            </button>
          )}
        </>
      )}
    >
      <form id={FORM_ID} className="tool-form" onSubmit={handleSubmit} noValidate>
        {step === 'basics' && (
          <>
            {kind !== 'mcp' &&
              (isNew ? (
                <fieldset className="tool-types">
                  <legend>
                    <h3>อยากให้ Tool ทำอะไร</h3>
                  </legend>
                  {TOOL_TYPES.map((type) => (
                    <label key={type.id} className="start-option">
                      <input
                        type="radio"
                        name="tool-type"
                        checked={kind === type.id}
                        onChange={() => {
                          change({ kind: type.id, ...(parsed && 'parameters' in parsed && { parameters: parsed.parameters }) })
                          setSchema(null)
                        }}
                      />
                      <span>
                        <strong>{type.label}</strong>
                        <span className="muted">{type.detail}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              ) : (
                <p>
                  <span className="tag">{TOOL_TYPES.find((type) => type.id === kind)?.label}</span>
                </p>
              ))}

            <h3>ข้อมูลทั่วไป</h3>
            <label className="field">
              ชื่อ Tool
              <input
                type="text"
                placeholder={TOOL_TYPES.find((type) => type.id === kind)?.namePlaceholder ?? 'เช่น ระบบคลังสินค้า'}
                maxLength={60}
                required
                value={values.name}
                aria-invalid={Boolean(errors.name)}
                aria-describedby="tool-name-error"
                onChange={(event) => change({ name: event.target.value })}
              />
            </label>
            <p id="tool-name-error" className="field-error" role="alert">
              {errors.name}
            </p>
            <label className="field">
              คำอธิบาย (ไม่บังคับ)
              <textarea
                rows={2}
                maxLength={300}
                placeholder="เช่น ใช้เมื่อลูกค้าถามว่าของถึงไหนแล้ว"
                value={values.description}
                aria-describedby="tool-description-hint"
                onChange={(event) => change({ description: event.target.value })}
              />
            </label>
            <p id="tool-description-hint" className="muted field-hint">
              Agent อ่านข้อความนี้เพื่อตัดสินใจว่าจะใช้ Tool เมื่อไร
            </p>
            {kind === 'mcp' && (
              <>
                <label className="field">
                  ที่อยู่เซิร์ฟเวอร์
                  <input
                    type="url"
                    placeholder="https://example.com/mcp"
                    value={values.target}
                    aria-invalid={Boolean(errors.target)}
                    aria-describedby="tool-target-error"
                    onChange={(event) => change({ target: event.target.value })}
                  />
                </label>
                <p id="tool-target-error" className="field-error" role="alert">
                  {errors.target}
                </p>
              </>
            )}
          </>
        )}

        {step === 'request' && (
          <HttpFields
            mode={mode}
            values={values}
            secret={secret}
            errors={errors}
            onChange={change}
            onSecretChange={(value) => {
              setSecret(value)
              setErrors((current) => ({ ...current, secret: '' }))
            }}
          />
        )}

        {step === 'parameters' && (
          <>
            <div className="row between parameters-head">
              <h3>พารามิเตอร์</h3>
              {kind === 'http' && (
                <button type="button" className="button" onClick={toggleSchema}>
                  {schema === null ? 'แก้เป็น JSON Schema' : 'กลับไปแบบฟอร์ม'}
                </button>
              )}
            </div>
            <p className="muted field-hint">ข้อมูลที่ Agent ต้องถามหรือดึงจากบทสนทนา แล้วส่งไปกับ Tool ถ้าไม่ต้องใช้ให้ข้ามได้</p>
            {schema === null ? (
              <ToolParameters parameters={values.parameters} invalid={Boolean(errors.parameters)} onChange={(parameters) => change({ parameters })} />
            ) : (
              <label className="field">
                JSON Schema
                <textarea
                  className="schema"
                  rows={12}
                  spellCheck={false}
                  autoCapitalize="none"
                  value={schema}
                  aria-invalid={Boolean(errors.parameters)}
                  aria-describedby="tool-parameters-error"
                  onChange={(event) => {
                    setSchema(event.target.value)
                    setSchemaEdited(true)
                    setErrors((current) => ({ ...current, parameters: '' }))
                  }}
                />
              </label>
            )}
            <p id="tool-parameters-error" className="field-error" role="alert">
              {errors.parameters}
            </p>
            {missing.length > 0 && (
              <button
                type="button"
                className="text-button"
                onClick={() => change({ parameters: [...values.parameters.filter((row) => row.name.trim()), ...missing.map((name) => createParameter(name))] })}
              >
                + เพิ่ม {missing.join(', ')} ที่ใช้ใน URL
              </button>
            )}
          </>
        )}

        {step === 'agents' && (
          <fieldset aria-describedby="tool-agents-error">
            <legend>
              <h3>Agent ที่รับช่วงต่อ</h3>
            </legend>
            {agentNames.map((agent) => (
              <label key={agent} className="start-option">
                <input
                  type="checkbox"
                  checked={values.agents.includes(agent)}
                  aria-invalid={Boolean(errors.agents)}
                  onChange={(event) =>
                    change({ agents: event.target.checked ? agentNames.filter((item) => item === agent || values.agents.includes(item)) : values.agents.filter((item) => item !== agent) })
                  }
                />
                {agent}
              </label>
            ))}
            <p id="tool-agents-error" className="field-error" role="alert">
              {errors.agents}
            </p>
          </fieldset>
        )}

        {step === 'review' && <ToolReview values={cleaned} issues={issues} onEdit={(next) => (issues.some((issue) => issue.step === next) ? goFix(next) : goTo(next))} />}
      </form>
    </FormDrawer>
  )
}
