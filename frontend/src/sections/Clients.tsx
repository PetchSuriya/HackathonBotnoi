import { useState } from 'react'
import { PauseIcon, PlayIcon } from '../components/Icons'
import { CLIENTS } from '../data/content'
import { t } from '../i18n'

const HALF = Math.ceil(CLIENTS.length / 2)
const ROWS = [CLIENTS.slice(0, HALF), CLIENTS.slice(HALF)]

export function Clients() {
  const [isPaused, setIsPaused] = useState(false)

  return (
    <section id="clients" className="container">
      <div className="row between">
        <h2 className="small-heading">{t`องค์กรชั้นนำที่ไว้ใจ BOTNOI · ${CLIENTS.length} องค์กร`}</h2>
        <button
          type="button"
          className="marquee-toggle"
          aria-label={isPaused ? t('เลื่อนโลโก้ต่อ') : t('หยุดเลื่อนโลโก้')}
          onClick={() => setIsPaused((paused) => !paused)}
        >
          {isPaused ? <PlayIcon /> : <PauseIcon />}
        </button>
      </div>
      <div className={isPaused ? 'marquee paused' : 'marquee'}>
        {ROWS.map((clients) => (
          <div key={clients[0]} className="marquee-track">
            {/* ชุดที่ซ้ำมีไว้ให้เลื่อนวนต่อเนื่อง จึงซ่อนจาก screen reader */}
            {[0, 1, 2, 3].map((copy) => (
              <ul key={copy} aria-hidden={copy > 0}>
                {clients.map((client) => (
                  <li key={client}>{client}</li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
