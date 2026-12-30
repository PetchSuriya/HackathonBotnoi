import type { ReactNode } from 'react'
import { getAgentLook, getAgentTone, getPublishedAgents } from '../data/agents'
import { RobotFigure } from './MiniRobot'
import { t } from '../i18n'

interface SimCardProps {
  number: string
  /** Agent ที่รับสายเบอร์นี้ */
  agent: string
  outbound: boolean
  /** เพิ่งเปิดใช้ หุ่นยนต์ดีใจ */
  cheer?: boolean
  /** ตัวตั้งค่าใต้ซิม */
  children?: ReactNode
}

/** เบอร์หนึ่งเบอร์เป็นซิมหนึ่งใบ สีตาม Agent ที่รับสาย */
export function SimCard({ number, agent, outbound, cheer, children }: SimCardProps) {
  const owner = getPublishedAgents().find((item) => item.name === agent)
  return (
    <div className={`sim ${owner ? getAgentTone(owner.id) : ''}`}>
      <div className="sim-face">
        <i className="sim-chip" aria-hidden="true" />
        <p className="sim-number">{number}</p>
        <ul className="sim-uses">
          <li>{t('รับสายเข้า')}</li>
          {outbound && <li>{t('โทรออก')}</li>}
        </ul>
        <div className={`sim-robot ${cheer ? 'cheer' : ''}`}>
          <RobotFigure look={owner && getAgentLook(owner)} />
        </div>
      </div>
      {children}
    </div>
  )
}

interface SwitchProps {
  label: string
  /** ชื่อเต็มสำหรับโปรแกรมอ่านหน้าจอ */
  name?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Switch({ label, name, checked, onChange }: SwitchProps) {
  return (
    <label className="sim-switch">
      <span>{label}</span>
      <input type="checkbox" role="switch" aria-label={name} checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  )
}
