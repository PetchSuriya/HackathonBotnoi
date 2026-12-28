import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { BUILD_QUESTIONS } from '../data/chatbots'
import { Dialog } from './Dialog'

interface BuildChatDialogProps {
  /** สิ่งที่ผู้ใช้เล่าไว้ก่อนเริ่มคุย */
  idea: string
  existingNames: string[]
  onCancel: () => void
  onCreate: (name: string) => void
}

/** บทสนทนาจำลอง ถามตามลำดับที่กำหนดไว้ ยังไม่ได้ใช้ AI จริง */
export function BuildChatDialog({ idea, existingNames, onCancel, onCreate }: BuildChatDialogProps) {
  const [answers, setAnswers] = useState<string[]>([])
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const log = useRef<HTMLUListElement>(null)
  const reply = useRef<HTMLDivElement>(null)
  const question = BUILD_QUESTIONS[answers.length]

  // ทุกคำตอบเปลี่ยนชุดปุ่มด้านล่าง จึงเลื่อนไปข้อความล่าสุดและย้ายโฟกัสตาม
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
    reply.current?.querySelector<HTMLElement>('input, button')?.focus()
  }, [answers.length])

  const lines = [
    { mine: true, text: idea },
    ...BUILD_QUESTIONS.slice(0, answers.length + 1).flatMap(({ text }, index) => [
      { mine: false, text },
      ...(index < answers.length ? [{ mine: true, text: answers[index] }] : []),
    ]),
    ...(question ? [] : [{ mine: false, text: `พร้อมแล้วครับ จะสร้าง “${answers.at(-1)}” เป็นแบบร่างให้ แก้ไขต่อได้ก่อนเผยแพร่` }]),
  ]

  const submitName = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    const problem = !trimmed ? 'กรุณาตั้งชื่อ agent' : existingNames.includes(trimmed) ? 'มี agent ชื่อนี้แล้ว ลองใช้ชื่ออื่น' : ''
    setError(problem)
    if (problem) reply.current?.querySelector('input')?.focus()
    else setAnswers([...answers, trimmed])
  }

  return (
    <Dialog title="สร้าง agent แชทด้วยการคุย" onClose={onCancel}>
      <ul ref={log} className="call-lines" role="log" aria-label="บทสนทนา" tabIndex={0}>
        {lines.map((line, index) => (
          <li key={index} className={line.mine ? 'mine' : undefined}>
            <span className="visually-hidden">{line.mine ? 'คุณ' : 'ผู้ช่วย'}: </span>
            <p>{line.text}</p>
          </li>
        ))}
      </ul>

      <div ref={reply} className="build-reply">
        {question?.options && (
          <div className="row" role="group" aria-label={question.text}>
            {question.options.map((option) => (
              <button key={option} type="button" className="button" onClick={() => setAnswers([...answers, option])}>
                {option}
              </button>
            ))}
          </div>
        )}
        {question && !question.options && (
          <form className="build-form" onSubmit={submitName} noValidate>
            <input
              type="text"
              aria-label="ชื่อ agent"
              placeholder="เช่น แชทร้านกาแฟ"
              maxLength={60}
              value={name}
              aria-invalid={Boolean(error)}
              aria-describedby="build-name-error"
              onChange={(event) => {
                setName(event.target.value)
                setError('')
              }}
            />
            <button type="submit" className="button primary">
              ส่ง
            </button>
          </form>
        )}
        <p id="build-name-error" className="field-error" role="alert">
          {error}
        </p>
        {!question && (
          <button type="button" className="button primary" onClick={() => onCreate(answers[answers.length - 1])}>
            สร้างแบบร่าง
          </button>
        )}
      </div>

      <p className="muted field-hint">บทสนทนานี้เป็นตัวอย่าง คำถามกำหนดไว้ล่วงหน้า</p>
      <div className="dialog-actions">
        {answers.length > 0 && (
          <button
            type="button"
            className="button"
            onClick={() => {
              setAnswers(answers.slice(0, -1))
              setError('')
            }}
          >
            ย้อนกลับ
          </button>
        )}
        <button type="button" className="button" onClick={onCancel}>
          ยกเลิก
        </button>
      </div>
    </Dialog>
  )
}
