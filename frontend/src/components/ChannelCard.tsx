import type { ReactNode } from 'react'

interface ChannelCardProps {
  name: string
  description: string
  icon: ReactNode
  status: 'connected' | 'disconnected' | 'soon'
  statusLabel: string
  /** ปุ่มของการ์ด ไม่ใส่ถ้ายังกดไม่ได้ */
  children?: ReactNode
}

/** ใช้ภายใน <ul className="channel-cards"> */
export function ChannelCard({ name, description, icon, status, statusLabel, children }: ChannelCardProps) {
  return (
    <li className={status}>
      <div className="channel-head">
        <span className="channel-icon">{icon}</span>
        <div>
          <h2>{name}</h2>
          <span className="channel-status">{statusLabel}</span>
        </div>
      </div>
      <p className="muted">{description}</p>
      {children}
    </li>
  )
}
