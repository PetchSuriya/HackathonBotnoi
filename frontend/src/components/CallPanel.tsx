import { useEffect, useState } from 'react'
import type { Ref } from 'react'
import { formatTime, getCallDetail } from '../data/analysis'
import type { Call } from '../data/analysis'
import { formatDuration } from '../data/dashboard'
import { PauseIcon, PlayIcon } from './Icons'
import { ResultLabel } from './ResultLabel'

const ANALYSIS_MESSAGE = {
  waiting: 'กำลังรอวิเคราะห์สายนี้ ผลจะแสดงเมื่อเสร็จ',
  failed: 'วิเคราะห์สายนี้ไม่สำเร็จ แต่ยังอ่านบทสนทนาได้ด้านล่าง',
}

interface CallPanelProps {
  call: Call
  headingRef: Ref<HTMLHeadingElement>
}

/** ใช้ key={call.id} เพื่อให้ตัวเล่นเสียงเริ่มใหม่เมื่อเปลี่ยนสาย */
export function CallPanel({ call, headingRef }: CallPanelProps) {
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const { summary, fields, lines } = getCallDetail(call)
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
    <aside className="call-panel" aria-label="รายละเอียดสาย">
      <h2 ref={headingRef} tabIndex={-1}>
        {call.topic}
      </h2>
      <p className="muted">
        {call.phone} · {formatTime(call.time)}
      </p>
      <p className="row">
        <ResultLabel result={call.result} />
        <span className="muted">{call.agent}</span>
      </p>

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

      {call.analysis === 'done' ? (
        <>
          <h3>สรุป</h3>
          <p>{summary}</p>
          <h3>ข้อมูลที่สกัดได้</h3>
          <dl>
            {fields.map((field) => (
              <div key={field.label}>
                <dt>{field.label}</dt>
                <dd>{field.value}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="analysis-message">{ANALYSIS_MESSAGE[call.analysis]}</p>
      )}

      <h3>บทสนทนา</h3>
      <ol className="call-lines" tabIndex={0} aria-label="บทสนทนา">
        {lines.map((line, i) => (
          <li key={i} className={line.speaker === 'ลูกค้า' ? 'mine' : undefined} aria-current={i === activeLine || undefined}>
            <span className="muted">{line.speaker}</span>
            <p>{line.text}</p>
          </li>
        ))}
      </ol>
    </aside>
  )
}
