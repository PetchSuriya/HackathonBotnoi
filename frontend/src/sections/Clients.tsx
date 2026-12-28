import { useState } from 'react'
import { CLIENTS } from '../data/content'

export function Clients() {
  const [isPaused, setIsPaused] = useState(false)

  return (
    <section id="clients" className="container">
      <div className="row between">
        <h2 className="small-heading">องค์กรชั้นนำที่ไว้ใจ BOTNOI · {CLIENTS.length} องค์กร</h2>
        <button type="button" className="button" onClick={() => setIsPaused((paused) => !paused)}>
          {isPaused ? '▶ เล่น Motion' : '⏸ หยุด Motion'}
        </button>
      </div>
      <div className="marquee">
        <div className={isPaused ? 'marquee-track paused' : 'marquee-track'}>
          {/* ชุดที่สองมีไว้ให้เลื่อนวนต่อเนื่อง จึงซ่อนจาก screen reader */}
          {[false, true].map((isCopy) => (
            <ul key={String(isCopy)} aria-hidden={isCopy}>
              {CLIENTS.map((client) => (
                <li key={client}>{client}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
