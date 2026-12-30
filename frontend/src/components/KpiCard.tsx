import type { ReactNode } from 'react'
import { NavIcon } from './Icons'
import type { NavIconName } from './Icons'
import { useCountUp } from './motion'
import { Sparkline } from './Sparkline'

interface KpiCardProps {
  title: string
  icon: NavIconName
  /** สีประจำตัวเลข ใช้กับไอคอน เส้นแนวโน้ม และพื้นอ่อน */
  color: 'total' | 'success' | 'violet' | 'amber'
  value: number
  format: (value: number) => string
  trend: number[]
  children: ReactNode
}

export function KpiCard({ title, icon, color, value, format, trend, children }: KpiCardProps) {
  const shown = useCountUp(value)
  return (
    <article className={`kpi-card ${color}`}>
      <div className="kpi-head">
        <NavIcon name={icon} />
        <h2>{title}</h2>
      </div>
      <p className="kpi">{format(shown)}</p>
      <div className="kpi-note">{children}</div>
      <Sparkline key={trend.join()} values={trend} />
    </article>
  )
}
