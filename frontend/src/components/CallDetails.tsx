import type { Ref } from 'react'
import type { CallDetail, Line } from '../data/analysis'

/** สรุปและข้อมูลที่สกัดได้ ใช้ในหน้า Analysis และสายทดสอบ */
export function CallSummary({ summary, fields }: Omit<CallDetail, 'lines'>) {
  return (
    <>
      <h3>สรุป</h3>
      <p>{summary}</p>
      <h3>ข้อมูลที่สกัดได้</h3>
      <dl>
        {fields.map((field) => (
          <div key={field.label}>
            <dt>{field.label}</dt>
            <dd>{field.value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

interface CallLinesProps {
  lines: Line[]
  /** ข้อความที่กำลังเล่นอยู่ */
  activeLine?: number
  /** สายที่กำลังคุย ให้โปรแกรมอ่านหน้าจออ่านข้อความใหม่ */
  live?: boolean
  ref?: Ref<HTMLOListElement>
}

export function CallLines({ lines, activeLine = -1, live = false, ref }: CallLinesProps) {
  return (
    <ol ref={ref} className="call-lines" role={live ? 'log' : undefined} tabIndex={0} aria-label="บทสนทนา">
      {lines.map((line, i) => (
        <li key={i} className={line.speaker === 'ลูกค้า' ? 'mine' : undefined} aria-current={i === activeLine || undefined}>
          <span className="muted">{line.speaker}</span>
          <p>{line.text}</p>
        </li>
      ))}
    </ol>
  )
}
