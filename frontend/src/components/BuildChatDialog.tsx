import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { VOICE_QUESTIONS, draftFromAnswers, suggestName } from '../data/buildChat'
import type { AgentDraft } from '../data/buildChat'
import { Dialog } from './Dialog'

const TYPING_TIME = 700

interface BuildChatDialogProps {
  existingNames: string[]
  onCancel: () => void
  onCreate: (name: string, draft: AgentDraft) => void
}

/** บทสนทนาจำลอง ถามตามลำดับที่กำหนดไว้ ยังไม่ได้ใช้ AI จริง */
export function BuildChatDialog({ existingNames, onCancel, onCreate }: BuildChatDialogProps) {
  const [answers, setAnswers] = useState<string[]>([])
  const [typing, setTyping] = useState(false)
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const log = useRef<HTMLUListElement>(null)
  const reply = useRef<HTMLDivElement>(null)

  const question = VOICE_QUESTIONS[answers.length]
  const draft = question ? null : draftFromAnswers(answers)

  useEffect(() => {
    if (!typing) return
    const timer = setTimeout(() => setTyping(false), TYPING_TIME)
    return () => clearTimeout(timer)
  }, [typing])

  // ทุกคำตอบเปลี่ยนชุดปุ่มด้านล่าง จึงเลื่อนไปข้อความล่าสุดและย้ายโฟกัสตาม
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
    if (typing) log.current?.focus({ preventScroll: true })
    else reply.current?.querySelector<HTMLElement>('input, button')?.focus()
  }, [answers.length, typing])

  const lines = VOICE_QUESTIONS.slice(0, answers.length + 1).flatMap(({ text }, index) => [
    ...(typing && index === answers.length ? [] : [{ mine: false, text }]),
    ...(index < answers.length ? [{ mine: true, text: answers[index] }] : []),
  ])
  if (draft && !typing) lines.push({ mine: false, text: 'ครบแล้วค่ะ ตรวจสรุปด้านล่าง ถ้าถูกต้องกด “สร้าง Agent” ได้เลย' })

  const answer = (text: string) => {
    const next = [...answers, text]
    setAnswers(next)
    setMessage('')
    setError('')
    setTyping(true)
    if (next.length === VOICE_QUESTIONS.length) setName(suggestName(next[1], existingNames))
  }

  const goBack = () => {
    setAnswers(answers.slice(0, -1))
    setMessage('')
    setError('')
    setTyping(false)
  }

  const fail = (problem: string) => {
    setError(problem)
    reply.current?.querySelector('input')?.focus()
  }

  const submitAnswer = (event: FormEvent) => {
    event.preventDefault()
    if (message.trim()) answer(message.trim())
    else fail('พิมพ์คำตอบ หรือเลือกจากตัวเลือกด้านบน')
  }

  const submitName = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) fail('กรุณาตั้งชื่อ Agent')
    else if (existingNames.includes(trimmed)) fail('มี Agent ชื่อนี้แล้ว ลองใช้ชื่ออื่น')
    else if (draft) onCreate(trimmed, draft)
  }

  const errorText = (
    <p id="build-reply-error" className="field-error" role="alert">
      {error}
    </p>
  )

  return (
    <Dialog title="สร้าง Agent ด้วยการคุย" onClose={onCancel}>
      <ul ref={log} className="call-lines build-lines" role="log" aria-label="บทสนทนา" tabIndex={0}>
        {lines.map((line, index) => (
          <li key={index} className={line.mine ? 'mine' : undefined}>
            <span className="visually-hidden">{line.mine ? 'คุณ' : 'ผู้ช่วย'}: </span>
            <p>{line.text}</p>
          </li>
        ))}
        {typing && <li className="muted">ผู้ช่วยกำลังพิมพ์…</li>}
      </ul>

      <div ref={reply} className="build-reply">
        {!typing && question && (
          <>
            <div className="row" role="group" aria-label="คำตอบที่แนะนำ">
              {question.options.map((option) => (
                <button key={option} type="button" className="button" onClick={() => answer(option)}>
                  {option}
                </button>
              ))}
            </div>
            <form className="build-form" onSubmit={submitAnswer} noValidate>
              <input
                type="text"
                aria-label={`คำตอบ: ${question.label}`}
                placeholder={question.placeholder}
                autoComplete="off"
                maxLength={300}
                value={message}
                aria-invalid={Boolean(error)}
                aria-describedby="build-reply-error"
                onChange={(event) => {
                  setMessage(event.target.value)
                  setError('')
                }}
              />
              <button type="submit" className="button primary">
                ส่ง
              </button>
            </form>
            {errorText}
          </>
        )}
        {!typing && draft && (
          <form id="build-create" onSubmit={submitName} noValidate>
            <label className="field">
              ชื่อ Agent
              <input
                type="text"
                maxLength={60}
                value={name}
                aria-invalid={Boolean(error)}
                aria-describedby="build-reply-error"
                onChange={(event) => {
                  setName(event.target.value)
                  setError('')
                }}
              />
            </label>
            {errorText}
            <dl className="build-summary" aria-label="สรุปสิ่งที่จะสร้าง">
              {[
                ...VOICE_QUESTIONS.map(({ label }, index) => [label, answers[index]]),
                ['เสียงพูด', draft.voice],
                ['คำทักทาย', draft.greeting],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </form>
        )}
      </div>

      <p className="muted field-hint">บทสนทนานี้เป็นตัวอย่าง คำถามกำหนดไว้ล่วงหน้า</p>
      <div className="dialog-actions">
        {answers.length > 0 && (
          <button type="button" className="button" onClick={goBack}>
            ย้อนกลับ
          </button>
        )}
        <button type="button" className="button" onClick={onCancel}>
          ยกเลิก
        </button>
        {!typing && draft && (
          <button type="submit" form="build-create" className="button primary">
            สร้าง Agent
          </button>
        )}
      </div>
    </Dialog>
  )
}
