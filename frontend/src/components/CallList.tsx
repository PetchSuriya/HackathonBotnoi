import { formatClock, formatDay } from '../data/analysis'
import type { Call } from '../data/analysis'
import { formatDuration } from '../data/dashboard'
import { Highlight } from './Highlight'
import { ResultLabel } from './ResultLabel'
import type { Mode } from './Sidebar'

interface CallListProps {
  mode: Mode
  calls: Call[]
  selected: Call
  query: string
  onSelect: (id: string) => void
}

/** รายการสายแบบกล่องข้อความ แบ่งกลุ่มตามวัน */
export function CallList({ mode, calls, selected, query, onSelect }: CallListProps) {
  const days = [...new Set(calls.map((call) => formatDay(call.time)))]
  return days.map((day) => (
    <section key={day} aria-label={day}>
      <h2>{day}</h2>
      <ul>
        {calls
          .filter((call) => formatDay(call.time) === day)
          .map((call) => (
            <li key={call.id}>
              <button type="button" className="call-item" aria-pressed={call === selected} onClick={() => onSelect(call.id)}>
                <span className="call-topic">
                  <Highlight text={call.topic} query={query} />
                </span>
                <span className="call-clock">{formatClock(call.time)}</span>
                <span className="muted">
                  <Highlight text={call.contact} query={query} /> · {call.agent}
                </span>
                <span className="muted call-length">{mode === 'chat' ? call.source : formatDuration(call.seconds)}</span>
                <span className="call-state">
                  <ResultLabel result={call.result} />
                  {call.analysis === 'waiting' && <span className="muted">รอวิเคราะห์</span>}
                  {call.analysis === 'failed' && <span className="muted">วิเคราะห์ไม่สำเร็จ</span>}
                </span>
              </button>
            </li>
          ))}
      </ul>
    </section>
  ))
}
