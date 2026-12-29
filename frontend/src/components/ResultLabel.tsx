import { RESULT_COLORS } from '../data/analysis'
import type { Result } from '../data/analysis'

export function ResultLabel({ result }: { result: Result }) {
  return (
    <span className={`result ${RESULT_COLORS[result]}`}>
      <i />
      {result}
    </span>
  )
}
