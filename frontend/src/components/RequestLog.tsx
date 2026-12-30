import { useState } from 'react'
import { describeStatus } from '../data/developers'
import type { RequestEntry } from '../data/developers'
import { ChoiceGroup } from './ChoiceGroup'
import { NavIcon } from './Icons'
import { t } from '../i18n'

const FILTERS = [
  { id: 'all', label: t('ทั้งหมด') },
  { id: 'success', label: t('สำเร็จ') },
  { id: 'failed', label: t('ผิดพลาด') },
]
const getOutcome = (status: number) => (status < 400 ? 'success' : 'failed')

interface RequestLogProps {
  requests: RequestEntry[]
  onTry: () => void
}

/** request ล่าสุด กดแต่ละแถวเพื่อดูว่าเกิดอะไรขึ้นและแก้อย่างไร */
export function RequestLog({ requests, onTry }: RequestLogProps) {
  const [filter, setFilter] = useState('all')
  const shown = requests.filter((request) => filter === 'all' || getOutcome(request.status) === filter)
  const failed = requests.filter((request) => request.status >= 400).length
  const slowest = Math.max(...requests.map((request) => request.milliseconds))

  return (
    <section className="log" aria-labelledby="log-heading">
      <div className="log-head">
        <div>
          <h2 id="log-heading">{t`${requests.length} request ล่าสุด`}</h2>
          <p>
            {t`สำเร็จ ${requests.length - failed} · ผิดพลาด ${failed}`}
          </p>
        </div>
        <ul className="log-pulse" aria-hidden="true">
          {requests
            .slice(0, 24)
            .toReversed()
            .map((request) => (
              <li key={request.id} className={getOutcome(request.status)} style={{ height: `${25 + (request.milliseconds / slowest) * 75}%` }} />
            ))}
        </ul>
        <ChoiceGroup label={t('ผลลัพธ์')} options={FILTERS} value={filter} onChange={setFilter} />
      </div>
      <ul className="log-rows">
        {shown.map((request) => {
          const { title, help } = describeStatus(request.status)
          return (
            <li key={request.id} className={getOutcome(request.status)}>
              <details>
                <summary>
                  <b className="log-status">{request.status}</b>
                  <span className="log-path">
                    <code>
                      {request.method} {request.path}
                    </code>
                    <span className="muted">{title}</span>
                  </span>
                  <span className="log-time muted">
                    {request.time}
                    <span>{request.milliseconds} ms</span>
                  </span>
                  <NavIcon name="down" />
                </summary>
                <div className="log-help">
                  <p>{help}</p>
                  {request.status >= 400 && (
                    <button type="button" className="text-button" onClick={onTry}>
                      {t('ไปลองส่งใหม่ →')}
                    </button>
                  )}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
