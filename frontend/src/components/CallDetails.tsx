import type { Ref } from 'react'
import type { CallDetail, Line } from '../data/analysis'
import { NavIcon } from './Icons'

/** สรุปและข้อมูลที่สกัดได้ ใช้ในหน้า Analysis และสายทดสอบ */
export function CallSummary({ summary, fields }: Omit<CallDetail, 'lines'>) {
  return (
    <>
      <p className="summary-text">{summary}</p>
      <dl>
        {fields.map((field) => (
          <div key={field.label}>
            <dt>
              <NavIcon name={field.icon} />
              {field.label}
            </dt>
            <dd>{field.value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

interface CallLinesProps {
  lines: Line[]
  /** สายที่กำลังคุย ให้โปรแกรมอ่านหน้าจออ่านข้อความใหม่ */
  live?: boolean
  ref?: Ref<HTMLOListElement>
}

/** บทสนทนาของสายทดสอบ ไม่มีเสียงให้เลื่อนฟังแบบหน้า Analysis */
export function CallLines({ lines, live = false, ref }: CallLinesProps) {
  return (
    <ol ref={ref} className="call-lines" role={live ? 'log' : undefined} tabIndex={0} aria-label="บทสนทนา">
      {lines.map((line, i) => (
        <li key={i} className={line.speaker === 'ลูกค้า' ? 'mine' : undefined}>
          <span className="muted">{line.speaker}</span>
          <p>{line.text}</p>
        </li>
      ))}
    </ol>
  )
}
