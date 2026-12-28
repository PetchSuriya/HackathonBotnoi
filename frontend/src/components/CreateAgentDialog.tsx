import { Fragment, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { START_OPTIONS, TEMPLATES, getTemplateText } from '../data/agents'
import type { StartText } from '../data/agents'
import { ChoiceGroup } from './ChoiceGroup'
import { Dialog } from './Dialog'

interface CreateAgentDialogProps {
  /** สร้างเองเลย ไม่ต้องเลือกวิธีเริ่ม */
  manual?: boolean
  existingNames: string[]
  onCancel: () => void
  /** เลือกคุยเพื่อสร้าง ชื่อและรายละเอียดจะถามในบทสนทนา */
  onChat?: () => void
  /** text คือคำทักทายและคำสั่งตั้งต้นตามวิธีเริ่มที่เลือก */
  onCreate: (name: string, description: string, start: string, text: StartText) => void
}

export function CreateAgentDialog({ manual = false, existingNames, onCancel, onChat, onCreate }: CreateAgentDialogProps) {
  const [start, setStart] = useState(START_OPTIONS[0].id)
  const [template, setTemplate] = useState(TEMPLATES[0])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const chatting = !manual && start === 'chat'
  const nameInput = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (chatting) return onChat?.()
    const trimmed = name.trim()
    const problem = !trimmed ? 'กรุณาตั้งชื่อ Agent' : existingNames.includes(trimmed) ? 'มี Agent ชื่อนี้แล้ว ลองใช้ชื่ออื่น' : ''
    if (problem) {
      setError(problem)
      nameInput.current?.focus()
      return
    }
    const detail = description.trim()
    const text = start === 'template' ? getTemplateText(template) : { greeting: '', prompt: '' }
    onCreate(trimmed, detail, start, text)
  }

  return (
    <Dialog title={manual ? 'สร้าง Agent เอง' : 'สร้าง Agent ใหม่ · เริ่มยังไงดี?'} onClose={onCancel}>
      <form onSubmit={handleSubmit} noValidate>
        {!manual && (
          <fieldset>
            <legend className="visually-hidden">วิธีเริ่มสร้าง</legend>
            {START_OPTIONS.map((option) => (
              <Fragment key={option.id}>
                <label className="start-option">
                  <input type="radio" name="start" checked={start === option.id} onChange={() => setStart(option.id)} />
                  <span>
                    <strong>{option.title}</strong>
                    <span className="muted">{option.detail}</span>
                  </span>
                </label>
                {option.id === 'template' && start === 'template' && (
                  <ChoiceGroup
                    label="เลือก template"
                    options={TEMPLATES.map((item) => ({ id: item, label: item }))}
                    value={template}
                    onChange={setTemplate}
                  />
                )}
              </Fragment>
            ))}
          </fieldset>
        )}

        {!chatting && (
          <>
            <label className="field">
              ชื่อ Agent
              <input
                ref={nameInput}
                type="text"
                placeholder="เช่น ผู้ช่วยฝ่ายขาย"
                maxLength={60}
                value={name}
                aria-invalid={Boolean(error)}
                aria-describedby="agent-name-error"
                onChange={(event) => {
                  setName(event.target.value)
                  setError('')
                }}
              />
            </label>
            <p id="agent-name-error" className="field-error" role="alert">
              {error}
            </p>
            <label className="field">
              คำอธิบาย (ไม่บังคับ)
              <input type="text" maxLength={120} value={description} onChange={(event) => setDescription(event.target.value)} />
            </label>
          </>
        )}

        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            ยกเลิก
          </button>
          <button type="submit" className="button primary">
            {chatting ? 'เริ่มคุย' : manual ? 'สร้างแบบร่าง' : 'ถัดไป'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
