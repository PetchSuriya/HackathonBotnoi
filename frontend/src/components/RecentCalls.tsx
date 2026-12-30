import { formatTime } from '../data/analysis'
import type { Call } from '../data/analysis'
import { useSeen } from './motion'
import { ResultLabel } from './ResultLabel'

interface RecentCallsProps {
  /** สาย หรือ แชท */
  unit: string
  calls: Call[]
  /** ลิงก์ไปหน้า Analysis ที่กรองเหมือนหน้านี้ */
  getHref: (call?: Call) => string
}

export function RecentCalls({ unit, calls, getHref }: RecentCallsProps) {
  const { ref, seen } = useSeen<HTMLElement>(0.25)
  return (
    <section ref={ref} className={seen ? 'dash-card latest-calls seen' : 'dash-card latest-calls'}>
      <div className="row between">
        <h2>{unit}ล่าสุด</h2>
        <a href={getHref()}>ดูทั้งหมด</a>
      </div>
      {!calls.length && <p className="muted">ยังไม่มี{unit}ที่ตรงกับตัวกรองนี้</p>}
      <ul>
        {calls.map((call) => (
          <li key={call.id}>
            <a href={getHref(call)}>
              <span>
                <strong>{call.topic}</strong>
                <ResultLabel result={call.result} />
              </span>
              <span className="muted">
                {call.contact} · {formatTime(call.time)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
