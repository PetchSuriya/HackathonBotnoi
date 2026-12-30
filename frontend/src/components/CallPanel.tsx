import { useEffect, useRef, useState } from 'react'
import type { Ref } from 'react'
import { formatTime } from '../data/analysis'
import type { Call, CallDetail } from '../data/analysis'
import { CallSummary } from './CallDetails'
import { CallPlayer } from './CallPlayer'
import { Highlight } from './Highlight'
import { NavIcon } from './Icons'
import { ResultLabel } from './ResultLabel'
import type { Mode } from './Sidebar'

const ANALYSIS_MESSAGE = {
  waiting: 'กำลังรอวิเคราะห์ ผลจะแสดงเมื่อเสร็จ ระหว่างนี้อ่านบทสนทนาได้',
  failed: 'วิเคราะห์ไม่สำเร็จ แต่ยังอ่านบทสนทนาได้',
}

interface CallPanelProps {
  mode: Mode
  call: Call
  detail: CallDetail
  query: string
  /** ไม่ส่งมาเมื่อไม่มีสายก่อนหน้าหรือถัดไป */
  onPrevious?: () => void
  onNext?: () => void
  headingRef: Ref<HTMLHeadingElement>
}

/** ห้องฟังสาย: เครื่องเล่นอยู่บน บทสนทนากับข้อมูลที่สกัดได้อยู่ข้างกัน แชทไม่มีเสียงจึงไม่มีเครื่องเล่น */
export function CallPanel({ mode, call, detail, query, onPrevious, onNext, headingRef }: CallPanelProps) {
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

  const { summary, fields, lines } = detail
  const isChat = mode === 'chat'
  const unit = isChat ? 'แชท' : 'สาย'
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
    <aside className="call-panel" aria-label={`รายละเอียด${unit}`}>
      <div className="call-stage">
        <div className="call-head">
          <div>
            <h2 ref={headingRef} tabIndex={-1}>
              {call.topic}
            </h2>
            <p>
              {call.contact} · {formatTime(call.time)} · {call.agent}
              {isChat && ` · ${call.source} · ตอบเฉลี่ย ${call.seconds} วิ`}
            </p>
          </div>
          <ResultLabel result={call.result} />
          <div className="call-nav">
            <button type="button" aria-label={`${unit}ก่อนหน้าในรายการ`} disabled={!onPrevious} onClick={onPrevious}>
              <NavIcon name="up" />
            </button>
            <button type="button" aria-label={`${unit}ถัดไปในรายการ`} disabled={!onNext} onClick={onNext}>
              <NavIcon name="down" />
            </button>
          </div>
        </div>
        {!isChat && (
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
        )}
      </div>

      <div key={call.id} className="call-body">
        <section aria-labelledby="call-lines-title">
          <h3 id="call-lines-title">บทสนทนา</h3>
          <ol ref={list} className="call-lines" tabIndex={0} aria-label={isChat ? 'บทสนทนา' : 'บทสนทนา กดข้อความเพื่อไปยังช่วงนั้น'}>
            {lines.map((line, i) => (
              <li key={i} className={line.speaker === 'ลูกค้า' ? 'mine' : undefined} aria-current={i === activeLine || undefined}>
                <span className="muted">{line.speaker}</span>
                {isChat ? (
                  <p>
                    <Highlight text={line.text} query={query} />
                  </p>
                ) : (
                  <button type="button" onClick={() => setPosition(Math.ceil((i / lines.length) * call.seconds) || 1)}>
                    <Highlight text={line.text} query={query} />
                  </button>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className="call-notes" aria-labelledby="call-notes-title">
          <h3 id="call-notes-title">สิ่งที่ Agent สกัดได้</h3>
          {call.analysis === 'done' ? (
            <CallSummary summary={summary} fields={fields} />
          ) : (
            <p className="analysis-message">{ANALYSIS_MESSAGE[call.analysis]}</p>
          )}
        </section>
      </div>
    </aside>
  )
}
