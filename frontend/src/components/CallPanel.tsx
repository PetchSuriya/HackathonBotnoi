import { useEffect, useRef, useState } from 'react'
import type { Ref } from 'react'
import { formatTime, getCallDetail } from '../data/analysis'
import type { Call } from '../data/analysis'
import { CallPlayer } from './CallPlayer'
import { Highlight } from './Highlight'
import { NavIcon } from './Icons'
import { ResultLabel } from './ResultLabel'
import { t } from '../i18n'

const ANALYSIS_MESSAGE = {
  waiting: t('กำลังรอวิเคราะห์สายนี้ ผลจะแสดงเมื่อเสร็จ ระหว่างนี้อ่านบทสนทนาได้'),
  failed: t('วิเคราะห์สายนี้ไม่สำเร็จ แต่ยังอ่านบทสนทนาได้'),
}

interface CallPanelProps {
  call: Call
  query: string
  /** ไม่ส่งมาเมื่อไม่มีสายก่อนหน้าหรือถัดไป */
  onPrevious?: () => void
  onNext?: () => void
  headingRef: Ref<HTMLHeadingElement>
}

/** ห้องฟังสาย: เครื่องเล่นอยู่บน บทสนทนากับข้อมูลที่สกัดได้อยู่ข้างกัน */
export function CallPanel({ call, query, onPrevious, onNext, headingRef }: CallPanelProps) {
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [callId, setCallId] = useState(call.id)
  const list = useRef<HTMLOListElement>(null)

  // เปลี่ยนสายแล้วเริ่มฟังใหม่ แต่จำความเร็วไว้ และไม่สร้างแผงใหม่เพื่อให้โฟกัสอยู่ที่ปุ่มเดิม
  if (callId !== call.id) {
    setCallId(call.id)
    setPlaying(false)
    setPosition(0)
  }

  const { summary, fields, lines } = getCallDetail(call)
  const ended = position >= call.seconds
  const isPlaying = playing && !ended
  const started = playing || position > 0
  const activeLine = started ? Math.min(lines.length - 1, Math.floor((position / call.seconds) * lines.length)) : -1

  // Mockup: ยังไม่มีไฟล์เสียง จึงเดินเวลาอย่างเดียว
  useEffect(() => {
    if (!isPlaying) return
    const timer = setInterval(() => setPosition((value) => value + 1), 1000 / speed)
    return () => clearInterval(timer)
  }, [isPlaying, speed])

  // เลื่อนเฉพาะในกล่องบทสนทนา ไม่ขยับทั้งหน้า
  useEffect(() => {
    const box = list.current
    const line = box?.children[Math.max(0, activeLine)] as HTMLElement | undefined
    if (box && line) box.scrollTo({ top: line.offsetTop - box.clientHeight / 2 + line.offsetHeight / 2 })
  }, [activeLine, call.id])

  const togglePlay = () => {
    if (ended) setPosition(0)
    setPlaying(!isPlaying)
  }

  return (
    <aside className="call-panel" aria-label={t('รายละเอียดสาย')}>
      <div className="call-stage">
        <div className="call-head">
          <div>
            <h2 ref={headingRef} tabIndex={-1}>
              {call.topic}
            </h2>
            <p>
              {call.phone} · {formatTime(call.time)} · {call.agent}
            </p>
          </div>
          <ResultLabel result={call.result} />
          <div className="call-nav">
            <button type="button" aria-label={t('สายก่อนหน้าในรายการ')} disabled={!onPrevious} onClick={onPrevious}>
              <NavIcon name="up" />
            </button>
            <button type="button" aria-label={t('สายถัดไปในรายการ')} disabled={!onNext} onClick={onNext}>
              <NavIcon name="down" />
            </button>
          </div>
        </div>
        <CallPlayer
          seed={call.time / 60_000}
          seconds={call.seconds}
          lines={lines}
          position={position}
          playing={isPlaying}
          speed={speed}
          onSeek={setPosition}
          onToggle={togglePlay}
          onSpeed={setSpeed}
        />
      </div>

      <div key={call.id} className="call-body">
        <section aria-labelledby="call-lines-title">
          <h3 id="call-lines-title">{t('บทสนทนา')}</h3>
          <ol ref={list} className="call-lines" tabIndex={0} aria-label={t('บทสนทนา กดข้อความเพื่อไปยังช่วงนั้น')}>
            {lines.map((line, i) => (
              <li key={i} className={line.speaker === t('ลูกค้า') ? 'mine' : undefined} aria-current={i === activeLine || undefined}>
                <span className="muted">{line.speaker}</span>
                <button type="button" onClick={() => setPosition(Math.ceil((i / lines.length) * call.seconds) || 1)}>
                  <Highlight text={line.text} query={query} />
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section className="call-notes" aria-labelledby="call-notes-title">
          <h3 id="call-notes-title">{t('สิ่งที่ Agent สกัดได้')}</h3>
          {call.analysis === 'done' ? (
            <>
              <p className="summary-text">{summary}</p>
              <dl>
                {fields.map((field) => (
                  <div key={field.label}>
                    <dt>
                      <NavIcon name={field.icon} />
                      {field.label}
                    </dt>
                    <dd>{field.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="analysis-message">{ANALYSIS_MESSAGE[call.analysis]}</p>
          )}
        </section>
      </div>
    </aside>
  )
}
