import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { BUILD_QUESTIONS, IDEAS } from '../data/chatbots'
import { RobotFigure } from './MiniRobot'
import { t } from '../i18n'

interface BotBuilderProps {
  /** สิ่งที่ผู้ใช้ตอบแล้ว ข้อแรกคือเรื่องที่อยากให้ช่วย ตามด้วยคำตอบของ BUILD_QUESTIONS */
  answers: string[]
  existingNames: string[]
  onChange: (answers: string[]) => void
  onCreate: () => void
}

const OPENING = t('สวัสดีครับ อยากได้แชทบอทไว้ช่วยเรื่องอะไร เล่าให้ฟังหน่อย')

/** คุยกับน้องบอทเพื่อสร้างแชทบอท คำถามกำหนดไว้ล่วงหน้า ยังไม่ได้ใช้ AI จริง */
export function BotBuilder({ answers, existingNames, onChange, onCreate }: BotBuilderProps) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const log = useRef<HTMLUListElement>(null)
  const reply = useRef<HTMLDivElement>(null)
  const steps = [{ text: OPENING }, ...BUILD_QUESTIONS]
  const step = answers.length
  const lastStep = useRef(step)
  const question = steps[step] as (typeof BUILD_QUESTIONS)[number] | undefined
  const isNaming = step === steps.length - 1

  // ทุกคำตอบเปลี่ยนชุดปุ่มด้านล่าง จึงเลื่อนไปข้อความล่าสุดและย้ายโฟกัสตาม
  useEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    log.current?.scrollTo({ top: log.current.scrollHeight })
    reply.current?.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true })
  }, [step])

  const answer = (value: string) => {
    setText('')
    setError('')
    onChange([...answers, value])
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const value = text.trim()
    const problem = !value
      ? isNaming
        ? t('กรุณาตั้งชื่อบอท')
        : t('เล่าสั้น ๆ ก่อนว่าอยากให้ช่วยเรื่องอะไร')
      : isNaming && existingNames.includes(value)
        ? t('มีบอทชื่อนี้แล้ว ลองใช้ชื่ออื่น')
        : ''
    if (!problem) return answer(value)
    setError(problem)
    reply.current?.querySelector('input')?.focus()
  }

  return (
    <section className="builder" aria-labelledby="builder-heading">
      <div className="builder-head">
        <div key={step} className={question ? 'builder-robot agent' : 'builder-robot cheer'}>
          <RobotFigure />
        </div>
        <div>
          <h2 id="builder-heading">{t('สร้างบอทด้วยการคุย')}</h2>
          <p>{t`ตอบ ${steps.length} คำถาม ได้บอทหนึ่งตัว`}</p>
          <div className="builder-steps" role="img" aria-label={t`ตอบแล้ว ${step} จาก ${steps.length} ข้อ`}>
            {steps.map((item, index) => (
              <i key={item.text} className={index < step ? 'done' : undefined} />
            ))}
          </div>
        </div>
      </div>

      <ul ref={log} className="builder-log" role="log" aria-label={t('บทสนทนา')} tabIndex={0}>
        {steps.slice(0, step + 1).map((item, index) => [
          <li key={item.text}>
            <span className="visually-hidden">{t('น้องบอท:')} </span>
            {item.text}
          </li>,
          index < step && (
            <li key={`answer-${index}`} className="mine">
              <span className="visually-hidden">{t('คุณ:')} </span>
              {answers[index]}
            </li>
          ),
        ])}
        {!question && <li>{t('เรียบร้อยครับ ดูตัวอย่างในโทรศัพท์ได้เลย ถ้าชอบก็กดสร้าง')}</li>}
      </ul>

      <div ref={reply} className="builder-reply">
        {step === 0 && (
          <div className="builder-chips" role="group" aria-label={t('ตัวอย่างธุรกิจ')}>
            {IDEAS.map((idea) => (
              <button key={idea.label} type="button" onClick={() => answer(idea.text)}>
                {idea.label}
              </button>
            ))}
          </div>
        )}
        {question?.options && (
          <div className="builder-chips large" role="group" aria-label={question.text}>
            {question.options.map((option) => (
              <button key={option} type="button" onClick={() => answer(option)}>
                {option}
              </button>
            ))}
          </div>
        )}
        {question && !question.options && (
          <form className="build-form" noValidate onSubmit={submit}>
            <input
              type="text"
              aria-label={isNaming ? t('ชื่อบอท') : t('เรื่องที่อยากให้บอทช่วย')}
              aria-describedby="builder-error"
              aria-invalid={Boolean(error)}
              placeholder={isNaming ? t('เช่น แชทร้านกาแฟ') : t('หรือพิมพ์เล่าเอง...')}
              autoComplete="off"
              maxLength={isNaming ? 40 : 120}
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setError('')
              }}
            />
            <button type="submit" className="button primary">
              {t('ส่ง')}
            </button>
          </form>
        )}
        {!question && (
          <button type="button" className="button primary builder-create" onClick={onCreate}>
            {t`สร้าง “${answers.at(-1)}”`}
          </button>
        )}
        <p id="builder-error" className="field-error" role="alert">
          {error}
        </p>
        {step > 0 && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setText('')
              setError('')
              onChange(answers.slice(0, -1))
            }}
          >
            {t('← แก้คำตอบก่อนหน้า')}
          </button>
        )}
      </div>
    </section>
  )
}
