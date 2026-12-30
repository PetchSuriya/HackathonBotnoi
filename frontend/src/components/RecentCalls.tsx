import { formatTime } from '../data/analysis'
import type { Call } from '../data/analysis'
import { useSeen } from './motion'
import { ResultLabel } from './ResultLabel'
import { t } from '../i18n'

interface RecentCallsProps {
  calls: Call[]
  /** ลิงก์ไปหน้า Analysis ที่กรองเหมือนหน้านี้ */
  getHref: (call?: Call) => string
}

export function RecentCalls({ calls, getHref }: RecentCallsProps) {
  const { ref, seen } = useSeen<HTMLElement>(0.25)
  return (
    <section ref={ref} className={seen ? 'dash-card latest-calls seen' : 'dash-card latest-calls'}>
      <div className="row between">
        <h2>{t('สายล่าสุด')}</h2>
        <a href={getHref()}>{t('ดูทั้งหมด')}</a>
      </div>
      <ul>
        {calls.map((call) => (
          <li key={call.id}>
            <a href={getHref(call)}>
              <span>
                <strong>{call.topic}</strong>
                <ResultLabel result={call.result} />
              </span>
              <span className="muted">
                {call.phone} · {formatTime(call.time)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
