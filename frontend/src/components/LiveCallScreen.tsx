import { useEffect, useRef } from 'react'
import type { AgentLook } from '../data/agents'
import { formatDuration } from '../data/dashboard'
import { CUSTOMER_REPLY, CUSTOMER_REPLY_AT } from '../data/outbound'
import type { LiveCall } from '../data/outbound'
import { RobotFigure } from './MiniRobot'
import { ResultLabel } from './ResultLabel'
import { t } from '../i18n'

const BARS = [0.4, 0.7, 0.5, 0.9, 0.6, 1, 0.75, 0.5, 0.85, 0.6, 0.35]

interface LiveCallScreenProps {
  call: LiveCall
  greeting: string
  /** ชุดของหุ่นยนต์ตามหน้าที่ */
  look?: AgentLook
  onHangUp: () => void
  onClose: () => void
}

/** หน้าจอมือถือระหว่างสาย: รอรับ → กำลังคุย → สรุป */
export function LiveCallScreen({ call, greeting, look, onHangUp, onClose }: LiveCallScreenProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  const { phone, agent, seconds, result } = call
  const talking = !result && seconds >= 0
  const customerTurn = talking && seconds >= CUSTOMER_REPLY_AT

  // ปุ่มที่กดไว้หายไปแล้ว ย้ายโฟกัสมาที่หน้าจอใหม่
  useEffect(() => heading.current?.focus(), [result])

  return (
    <div className={`live-call ${result ? 'ended' : talking ? 'talking' : 'ringing'}`}>
      <p role="status">{result ? t('จบสายแล้ว') : talking ? t('กำลังคุย') : t('รอปลายทางรับสาย')}</p>
      <h2 ref={heading} tabIndex={-1}>
        {phone}
      </h2>
      <div className={`live-robot ${result === t('สำเร็จ') ? 'cheer' : talking && !customerTurn ? 'agent' : ''}`}>
        <RobotFigure look={look} />
      </div>
      <p className="live-agent">{agent}</p>
      {result ? (
        <p className="live-result">
          <ResultLabel result={result} />
          <span>{t`คุย ${formatDuration(seconds)}`}</span>
        </p>
      ) : (
        <>
          <p className="live-time" aria-hidden="true">
            {talking ? formatDuration(seconds) : '· · ·'}
          </p>
          <div className={`live-wave ${customerTurn ? 'customer' : ''}`} aria-hidden="true">
            {BARS.map((height, index) => (
              <i key={index} style={{ height: `${height * 100}%`, animationDelay: `${index * -0.11}s` }} />
            ))}
          </div>
          <div className="live-lines">
            {talking && greeting && <p>{greeting}</p>}
            {customerTurn && <p className="customer">{CUSTOMER_REPLY}</p>}
          </div>
        </>
      )}
      {result ? (
        <button type="button" className="button primary dial-call" onClick={onClose}>
          {t('โทรเบอร์อื่น')}
        </button>
      ) : (
        <button type="button" className="button dial-call hang-up" data-tour="call-end" onClick={onHangUp}>
          {t('วางสาย')}
        </button>
      )}
    </div>
  )
}
