import { RESULTS, RESULT_COLORS } from '../data/analysis'
import type { Call } from '../data/analysis'
import { ALL } from '../data/dashboard'
import { t } from '../i18n'

interface ResultTabsProps {
  calls: Call[]
  value: string
  onChange: (result: string) => void
}

/** จำนวนสายแต่ละผล กดเพื่อกรองรายการ */
export function ResultTabs({ calls, value, onChange }: ResultTabsProps) {
  const tabs = [
    { label: ALL, color: 'total', count: calls.length },
    ...RESULTS.map((result) => ({
      label: result,
      color: RESULT_COLORS[result],
      count: calls.filter((call) => call.result === result).length,
    })),
  ]
  return (
    <div className="result-tabs" role="group" aria-label={t('กรองตามผลการโทร')}>
      {tabs.map((tab) => (
        <button key={tab.label} type="button" className={tab.color} aria-pressed={tab.label === value} onClick={() => onChange(tab.label)}>
          {tab.label}
          <span>{tab.count.toLocaleString()}</span>
        </button>
      ))}
    </div>
  )
}
