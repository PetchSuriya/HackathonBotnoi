import { useEffect, useState } from 'react'
import type { Ref } from 'react'
import { formatTime } from '../data/analysis'
import type { Call, CallDetail } from '../data/analysis'
import { formatDuration } from '../data/dashboard'
import { CallLines, CallSummary } from './CallDetails'
import { PauseIcon, PlayIcon } from './Icons'
import { ResultLabel } from './ResultLabel'
import type { Mode } from './Sidebar'

const ANALYSIS_MESSAGE = {
  waiting: 'กำลังรอวิเคราะห์ ผลจะแสดงเมื่อเสร็จ',
  failed: 'วิเคราะห์ไม่สำเร็จ แต่ยังอ่านบทสนทนาได้ด้านล่าง',
}

interface CallPanelProps {
  mode: Mode
  call: Call
  detail: CallDetail
  headingRef: Ref<HTMLHeadingElement>
}

/** ใช้ key={call.id} เพื่อให้ตัวเล่นเสียงเริ่มใหม่เมื่อเปลี่ยนสาย */
export function CallPanel({ mode, call, detail, headingRef }: CallPanelProps) {
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const { summary, fields, lines } = detail
  const ended = position >= call.seconds
  const isPlaying = playing && !ended
  const started = playing || position > 0
  const activeLine = started ? Math.min(lines.length - 1, Math.floor((position / call.seconds) * lines.length)) : -1

  // Mockup: ยังไม่มีไฟล์เสียง จึงเดินเวลาอย่างเดียว
  useEffect(() => {
    if (!isPlaying) return
    const timer = setInterval(() => setPosition((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [isPlaying])

  const togglePlay = () => {
    if (ended) setPosition(0)
    setPlaying(!isPlaying)
  }

  return (
    <aside className="call-panel" aria-label={mode === 'chat' ? 'รายละเอียดแชท' : 'รายละเอียดสาย'}>
      <h2 ref={headingRef} tabIndex={-1}>
        {call.topic}
      </h2>
      <p className="muted">
        {call.contact} · {formatTime(call.time)}
      </p>
      <p className="row">
        <ResultLabel result={call.result} />
        <span className="muted">{call.agent}</span>
      </p>

      {mode === 'chat' ? (
        <p className="muted call-note">
          {call.source} · ตอบเฉลี่ย {call.seconds} วิ
        </p>
      ) : (
        <>
          <div className="call-player">
            <button type="button" aria-label={isPlaying ? 'หยุดชั่วคราว' : 'เล่นเสียง'} onClick={togglePlay}>
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <input
              type="range"
              aria-label="ตำแหน่งเสียง"
              aria-valuetext={`${formatDuration(position)} จาก ${formatDuration(call.seconds)}`}
              min={0}
              max={call.seconds}
              value={position}
              onChange={(event) => setPosition(Number(event.target.value))}
            />
            <span>
              {formatDuration(position)} / {formatDuration(call.seconds)}
            </span>
          </div>
          <p className="muted call-note">ตัวอย่างนี้ยังไม่มีเสียงจริง</p>
        </>
      )}

      {call.analysis === 'done' ? (
        <CallSummary summary={summary} fields={fields} />
      ) : (
        <p className="analysis-message">{ANALYSIS_MESSAGE[call.analysis]}</p>
      )}

      <h3>บทสนทนา</h3>
      <CallLines lines={lines} activeLine={activeLine} />
    </aside>
  )
}
