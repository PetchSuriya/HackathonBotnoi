import { useSeen } from './motion'
import { t } from '../i18n'

interface SharePart {
  label: string
  value: number
  color: 'success' | 'second' | 'failed' | 'main' | 'cyan'
}

/** สัดส่วนเป็นแถบซ้อน รายการแรกรับเศษจากการปัด เพื่อให้รวมได้ 100% */
export function ShareCard({ title, parts }: { title: string; parts: SharePart[] }) {
  const { ref, seen } = useSeen<HTMLElement>(0.25)
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  const percents = parts.map((part) => (total ? Math.round((part.value / total) * 100) : 0))
  if (total) percents[0] = 100 - percents.slice(1).reduce((sum, percent) => sum + percent, 0)

  return (
    <article ref={ref} className={seen ? 'dash-card share-card seen' : 'dash-card share-card'}>
      <h2>{title}</h2>
      <div className="share-bar" aria-hidden="true">
        {parts.map(
          (part) => part.value > 0 && <i key={part.label} className={part.color} style={{ flexGrow: part.value }} />,
        )}
      </div>
      <ul>
        {parts.map((part, i) => (
          <li key={part.label}>
            <i className={part.color} />
            <span>{part.label}</span>
            <strong>{percents[i]}%</strong>
            <span className="muted">{t`${part.value.toLocaleString()} สาย`}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}
