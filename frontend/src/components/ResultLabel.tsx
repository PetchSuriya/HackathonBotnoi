import type { Result } from '../data/analysis'

const COLORS: Record<Result, string> = { สำเร็จ: 'success', ส่งต่อ: 'second', ไม่สำเร็จ: 'failed' }

export function ResultLabel({ result }: { result: Result }) {
  return (
    <span className={`result ${COLORS[result]}`}>
      <i />
      {result}
    </span>
  )
}
