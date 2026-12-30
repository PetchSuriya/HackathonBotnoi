import type { CSSProperties } from 'react'
import { OPEN_HOURS, WEEKDAYS, formatHour } from '../data/dashboard'
import { useSeen } from './motion'
import { t } from '../i18n'

/** จำนวนสายแยกตามวันและชั่วโมง ยิ่งเข้มยิ่งมีสายมาก */
export function BusyHours({ counts }: { counts: number[][] }) {
  const { ref, seen } = useSeen<HTMLElement>(0.25)
  const max = Math.max(1, ...counts.flat())
  return (
    <section ref={ref} className={seen ? 'dash-card busy-hours seen' : 'dash-card busy-hours'}>
      <div className="row between">
        <h2>{t('สายเยอะช่วงไหน')}</h2>
        <p className="heat-scale muted" aria-hidden="true">
          {t('น้อย')} <i /> {t('มาก')}
        </p>
      </div>
      <table>
        <caption className="visually-hidden">{t('จำนวนสายแยกตามวันและชั่วโมง')}</caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">{t('วัน')}</span>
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
              <th scope="row" aria-label={t`วัน${day.name}`}>
                {day.short}
              </th>
              {counts[row].map((count, i) => (
                <td
                  key={OPEN_HOURS[i]}
                  title={t`วัน${day.name} ${formatHour(OPEN_HOURS[i])} · ${count} สาย`}
                  style={{ '--level': count / max, '--order': row + i } as CSSProperties}
                >
                  {count}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">{t('ตัวเลขคือจำนวนสายที่เริ่มในชั่วโมงนั้น (น.)')}</p>
    </section>
  )
}
