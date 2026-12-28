import { useEffect, useRef, useState } from 'react'
import type { AgentValues } from '../data/agents'
import { formatDuration } from '../data/dashboard'
import { LINE_SECONDS, RING_SECONDS, createTestCall } from '../data/testCall'
import { CallLines, CallSummary } from './CallDetails'
import { Dialog } from './Dialog'
import { ResultLabel } from './ResultLabel'
import { Waveform } from './Waveform'

interface TestCallDrawerProps {
  values: AgentValues
  onClose: () => void
}

/** Mockup: ภาพจำลองทั้งหมด ไม่ใช้ไมโครโฟน ไม่มีเสียง และไม่ได้โทรออกจริง */
export function TestCallDrawer({ values, onClose }: TestCallDrawerProps) {
  const [call] = useState(() => createTestCall(values))
  /** วินาทีตั้งแต่เริ่มโทร รวมช่วงที่รอสาย */
  const [elapsed, setElapsed] = useState(0)
  const [hungUp, setHungUp] = useState(false)
  const log = useRef<HTMLOListElement>(null)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const hangUpButton = useRef<HTMLButtonElement>(null)

  const seconds = Math.max(0, elapsed - RING_SECONDS)
  const ringing = elapsed < RING_SECONDS
  const count = ringing ? 0 : Math.min(call.lines.length, Math.floor(seconds / LINE_SECONDS) + 1)
  const ended = hungUp || seconds >= call.lines.length * LINE_SECONDS
  const status = ended ? 'วางสายแล้ว' : ringing ? 'กำลังโทร…' : 'กำลังคุย'
  const lines = call.lines.slice(0, count)
  const speaking = !ended && lines.at(-1)?.speaker === 'บอท'
  const { result, ...detail } = call.getResult(count)

  useEffect(() => {
    if (ended) return
    const timer = setInterval(() => setElapsed((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [ended])

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [count])

  // ปุ่มที่กดหายไปเมื่อเปลี่ยนสถานะ จึงย้ายโฟกัสตาม
  useEffect(() => {
    if (ended) resultHeading.current?.focus()
    else hangUpButton.current?.focus()
  }, [ended])

  const callAgain = () => {
    setElapsed(0)
    setHungUp(false)
  }

  return (
    <Dialog drawer title={`ทดสอบโทร · ${values.name.trim() || 'Agent'}`} onClose={onClose}>
      <button type="button" className="side-toggle drawer-close" aria-label="ปิด" onClick={onClose}>
        <span aria-hidden="true">✕</span>
      </button>
      <div className="drawer-body test-call">
        <div className="test-call-status">
          <strong role="status">{status}</strong>
          <span className="test-call-time" role="timer" aria-label="เวลาคุย">
            {formatDuration(seconds)}
          </span>
          <Waveform active={speaking} />
          <p className="muted">
            {values.voice} · {values.language}
          </p>
        </div>
        <p className="muted call-note">สายจำลอง ไม่ใช้ไมโครโฟนและไม่มีเสียงจริง ใช้ค่าในฟอร์มตอนนี้ แม้ยังไม่ได้บันทึก</p>

        {ended ? (
          <section className="call-panel" aria-labelledby="test-call-result">
            <h2 ref={resultHeading} id="test-call-result" tabIndex={-1}>
              ผลการทดสอบ
            </h2>
            {count ? (
              <>
                <p className="row">
                  <ResultLabel result={result} />
                </p>
                <CallSummary {...detail} />
                <h3>บทสนทนา</h3>
                <CallLines lines={lines} />
              </>
            ) : (
              <p className="analysis-message">วางสายก่อนเริ่มคุย จึงยังไม่มีข้อมูลให้สรุป</p>
            )}
          </section>
        ) : (
          <CallLines ref={log} lines={lines} live />
        )}
      </div>
      <div className="drawer-foot">
        {ended ? (
          <>
            <button type="button" className="button" onClick={callAgain}>
              โทรอีกครั้ง
            </button>
            <button type="button" className="button primary" onClick={onClose}>
              กลับไปแก้ Agent
            </button>
          </>
        ) : (
          <button ref={hangUpButton} type="button" className="button danger" onClick={() => setHungUp(true)}>
            วางสาย
          </button>
        )}
      </div>
    </Dialog>
  )
}
