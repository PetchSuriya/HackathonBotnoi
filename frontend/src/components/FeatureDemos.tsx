// ตัวอย่างให้ลองเล่นในส่วน “ทำงานแทนทีมได้ทั้งวัน” ข้อมูลทั้งหมดเป็นข้อมูลจำลอง
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { DAY_MOMENTS, DOCUMENT_QUESTIONS, WEEK_CALLS } from '../data/content'
import { ChoiceGroup } from './ChoiceGroup'
import { PauseIcon, PlayIcon } from './Icons'
import { Waveform } from './Waveform'
import { useInView, useSeen } from './motion'
import { t } from '../i18n'

const START_HOUR = 8
const HOUR_TIME = 700

const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}:00`
const momentAt = (hour: number) => DAY_MOMENTS.findLast(({ from }) => hour >= from) ?? DAY_MOMENTS[DAY_MOMENTS.length - 1]

/** เลื่อนเวลาแล้วฟ้า ดวงอาทิตย์ และลูกค้าที่ติดต่อเข้ามาเปลี่ยนตาม เล่นวนเองตลอดที่อยู่ในจอ */
export function DayDemo() {
  const { ref, inView } = useInView<HTMLDivElement>()
  // elapsed นับต่อเนื่องข้ามวัน ดวงอาทิตย์จึงไม่หมุนย้อนตอนเที่ยงคืน
  const [elapsed, setElapsed] = useState(START_HOUR)
  const [isPlaying, setIsPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const hour = elapsed % 24
  const moment = momentAt(hour)
  const time = formatHour(hour)

  useEffect(() => {
    if (!inView || !isPlaying) return
    const timer = setTimeout(() => setElapsed(elapsed + 1), HOUR_TIME)
    return () => clearTimeout(timer)
  }, [inView, isPlaying, elapsed])

  return (
    <div ref={ref} className="day-demo">
      <div className={`sky ${moment.id}`} style={{ '--turn': `${(elapsed - 12) * 15}deg` } as CSSProperties}>
        {DAY_MOMENTS.map(({ id }) => (
          <i key={id} className={`sky-${id}`} />
        ))}
        <i className="sun" />
        <i className="moon" />
        <p className="sky-time">
          <b>{time}</b>
          {moment.name}
        </p>
        {/* เปลี่ยน key เพื่อให้บทสนทนาเด้งขึ้นใหม่เมื่อเปลี่ยนช่วงเวลา */}
        <div key={moment.id} className="sky-talk">
          <div className="sky-channel">
            <b>{moment.channel}</b>
            {moment.isCall ? <Waveform bars={26} active /> : <span className="typing" aria-hidden="true"><i /><i /><i /></span>}
          </div>
          {moment.lines.map(({ from, text }) => (
            <p key={text} className={from === 'customer' ? 'bubble mine' : 'bubble'}>
              {text}
            </p>
          ))}
        </div>
      </div>
      <div className="day-control">
        <button
          type="button"
          className="play"
          aria-label={isPlaying ? t('หยุดเวลา') : t('เล่นเวลาต่อ')}
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <div>
          <input
            className="slider"
            type="range"
            min={0}
            max={23}
            value={hour}
            aria-label={t('เลือกเวลาของวัน')}
            aria-valuetext={`${time} ${moment.name}`}
            onChange={(event) => {
              setElapsed(elapsed - hour + Number(event.target.value))
              setIsPlaying(false)
            }}
          />
          <p className="day-scale" aria-hidden="true">
            {[0, 6, 12, 18, 23].map((mark) => (
              <span key={mark} style={{ '--hour': mark } as CSSProperties}>
                {formatHour(mark)}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}

/** กดคำถามแล้วเห็นว่าบอทหยิบคำตอบมาจากบรรทัดไหนของเอกสาร */
export function AnswerDemo() {
  const [questionId, setQuestionId] = useState(DOCUMENT_QUESTIONS[0].id)
  const picked = DOCUMENT_QUESTIONS.find(({ id }) => id === questionId) ?? DOCUMENT_QUESTIONS[0]

  return (
    <div className="answer-demo">
      <ChoiceGroup label={t('ลองถามบอท')} options={DOCUMENT_QUESTIONS} value={questionId} onChange={setQuestionId} />
      <div className="source">
        <p>
          <b className="file-type">PDF</b> {t('กรมธรรม์ตัวอย่าง')}
        </p>
        <ul>
          {DOCUMENT_QUESTIONS.map(({ id, source }) => (
            <li key={id}>{id === questionId ? <mark>{source}</mark> : source}</li>
          ))}
        </ul>
      </div>
      <p key={questionId} className="bubble" role="status">
        {picked.answer}
      </p>
    </div>
  )
}

const MAX_CALLS = Math.max(...WEEK_CALLS.map(({ calls }) => calls))

/** ชี้หรือกดแท่งเพื่อดูจำนวนสายของวันนั้น */
export function WeekDemo() {
  const { ref, seen } = useSeen<HTMLDivElement>()
  const [picked, setPicked] = useState(() => WEEK_CALLS.findIndex(({ calls }) => calls === MAX_CALLS))
  const { day, calls } = WEEK_CALLS[picked]

  return (
    <div ref={ref} className={seen ? 'week-demo seen' : 'week-demo'}>
      <div className="row between">
        <p className="week-total">
          <b>{calls}</b> {t`สาย · วัน${day}`}
        </p>
        <span className="tag">{t('ตัวอย่าง')}</span>
      </div>
      <div className="week-bars" role="group" aria-label={t('จำนวนสายในแต่ละวัน')}>
        {WEEK_CALLS.map((item, index) => (
          <button
            key={item.day}
            type="button"
            aria-pressed={index === picked}
            aria-label={t`วัน${item.day} ${item.calls} สาย`}
            style={{ '--size': item.calls / MAX_CALLS, '--index': index } as CSSProperties}
            onPointerEnter={() => setPicked(index)}
            onClick={() => setPicked(index)}
          >
            <i />
            {item.short}
          </button>
        ))}
      </div>
    </div>
  )
}
