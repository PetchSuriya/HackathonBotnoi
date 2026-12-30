import { useState } from 'react'
import { HeroWaves } from './HeroBackdrop'
import { NavIcon } from './Icons'
import { RobotFigure } from './MiniRobot'
import { useLookAtPointer } from './motion'
import { t } from '../i18n'

interface DashboardHeroProps {
  rate: number
  change: number
  total: number
  busiest: string
  /** เรื่องที่หุ่นยนต์เล่าทีละข้อ มาจากข้อมูลที่กรองอยู่ */
  tips: string[]
}

function getStatus(change: number) {
  if (change > 0) return { title: t('สายช่วงนี้ไป⁠ได้⁠ดี'), compare: t`สูงกว่าช่วงก่อน ${change} จุด`, mood: 'cheer' }
  if (change < 0) return { title: t('สายช่วงนี้ควรดูเพิ่ม'), compare: t`ต่ำกว่าช่วงก่อน ${-change} จุด`, mood: '' }
  return { title: t('สายช่วงนี้ทรงตัว'), compare: t('เท่ากับช่วงก่อน'), mood: '' }
}

/** สรุปหนึ่งประโยคของช่วงที่เลือก กดหุ่นยนต์เพื่อฟังเรื่องที่น่าสนใจทีละข้อ */
export function DashboardHero({ rate, change, total, busiest, tips }: DashboardHeroProps) {
  const robot = useLookAtPointer<HTMLButtonElement>()
  const [turn, setTurn] = useState(0)
  const { title, compare, mood } = getStatus(change)
  const index = turn % tips.length
  const next = () => setTurn(turn + 1)

  return (
    <header className="dash-hero">
      <div className="hero-backdrop" aria-hidden="true">
        <HeroWaves />
      </div>
      <div className="dash-summary">
        <p className="row muted">
          Dashboard <span className="tag">{t('ข้อมูลจำลอง')}</span>
        </p>
        <h1>
          {t`${title} สำเร็จ ${rate}%`}
        </h1>
        <p>
          {t`${compare} จากทั้งหมด ${total.toLocaleString()} สาย · สายเยอะสุด${busiest}`}
        </p>
        <div className="row hero-actions">
          <a className="button primary" href="/outbound.html">
            <NavIcon name="phone" />
            {t('โทรออก')}
          </a>
          <a className="button" href="/agents.html">
            <NavIcon name="settings" />
            {t('ปรับ Agent')}
          </a>
        </div>
      </div>
      <div className="dash-says">
        <p key={tips[index]} role="status">
          {tips[index]}
        </p>
        <button type="button" className="text-button" onClick={next}>
          {t`เรื่องถัดไป (${index + 1}/${tips.length})`}
        </button>
      </div>
      <button ref={robot} type="button" className="dash-robot" aria-label={t('ให้หุ่นยนต์เล่าเรื่องถัดไป')} onClick={next}>
        {/* key ใหม่ทำให้ท่าทางเล่นซ้ำทุกครั้งที่เปลี่ยนเรื่อง */}
        <span key={`${mood}${turn}`} className={mood}>
          <RobotFigure />
        </span>
      </button>
    </header>
  )
}
