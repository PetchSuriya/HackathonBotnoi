import type { CSSProperties } from 'react'
import { OPEN_HOURS, WEEKDAYS, formatHour } from '../data/dashboard'
import { useSeen } from './motion'

/** จำนวนสายแยกตามวันและชั่วโมง ยิ่งเข้มยิ่งมีสายมาก */
export function BusyHours({ unit, counts }: { unit: string; counts: number[][] }) {
  const { ref, seen } = useSeen<HTMLElement>(0.25)
  const max = Math.max(1, ...counts.flat())
  return (
    <section ref={ref} className={seen ? 'dash-card busy-hours seen' : 'dash-card busy-hours'}>
      <div className="row between">
        <h2>{unit}เยอะช่วงไหน</h2>
        <p className="heat-scale muted" aria-hidden="true">
          น้อย <i /> มาก
        </p>
      </div>
      <table>
        <caption className="visually-hidden">จำนวน{unit}แยกตามวันและชั่วโมง</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">วัน</span>
            </th>
            {OPEN_HOURS.map((hour) => (
              <th key={hour} scope="col" aria-label={formatHour(hour)}>
                {hour}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {WEEKDAYS.map((day, row) => (
            <tr key={day.short}>
              <th scope="row" aria-label={`วัน${day.name}`}>
                {day.short}
              </th>
              {counts[row].map((count, i) => (
                <td
                  key={OPEN_HOURS[i]}
                  title={`วัน${day.name} ${formatHour(OPEN_HOURS[i])} · ${count} ${unit}`}
                  style={{ '--level': count / max, '--order': row + i } as CSSProperties}
                >
                  {count}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">ตัวเลขคือจำนวน{unit}ที่เริ่มในชั่วโมงนั้น (น.)</p>
    </section>
  )
}
