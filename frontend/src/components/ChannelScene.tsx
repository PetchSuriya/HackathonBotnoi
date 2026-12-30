import { useEffect, useState } from 'react'
import { NavIcon } from './Icons'
import { RobotFigure } from './MiniRobot'
import { useInView, useLookAtPointer } from './motion'
import { t } from '../i18n'

/** 0 รอลูกค้า, 1 ลูกค้าติดต่อเข้ามา, 2 Agent คุย (มิลลิวินาทีของแต่ละช่วง) */
const STEP_TIMES = [1600, 2200, 4200]
const ROUNDS = 2
/** รอก่อนเริ่มรอบไม่เท่ากัน จะได้ไม่ขยับพร้อมกันทุกการ์ด */
const EXTRA_WAIT: Record<string, number> = { web: 1700, 'digital-human': 3300, genesys: 4700 }

function Waves() {
  return (
    <span className="gate-waves">
      {[0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.8].map((height, index) => (
        <i key={index} style={{ height: `${height * 100}%`, animationDelay: `${index * -0.13}s` }} />
      ))}
    </span>
  )
}

function PhoneScene({ step }: { step: number }) {
  const talking = step === 2
  return (
    <div className={`gate-phone ${step === 1 ? 'ringing' : ''}`}>
      <b>{talking ? t('กำลังคุย') : t('สายเข้า')}</b>
      <span>{t('ลูกค้าของคุณ')}</span>
      <RobotFigure />
      {talking ? (
        <Waves />
      ) : (
        <p>
          <i />
          <i>
            <NavIcon name="phone" />
          </i>
        </p>
      )}
    </div>
  )
}

function WebScene({ step }: { step: number }) {
  return (
    <div className="gate-browser">
      <p>
        <i />
        <i />
        <i />
        <span>yourshop.com</span>
      </p>
      <div className="gate-page">
        <i />
        <i />
        <i />
        <i />
      </div>
      {step === 2 && <span className="gate-say">{t('สวัสดีค่ะ ให้ช่วยอะไรดีคะ')}</span>}
      <span className={step === 1 ? 'gate-widget pressed' : 'gate-widget'}>
        <RobotFigure />
      </span>
      <svg className={step === 0 ? 'gate-cursor' : 'gate-cursor there'} viewBox="0 0 24 24">
        <path d="M5 2l15 11-7 1.2L9.5 21z" />
      </svg>
    </div>
  )
}

function VideoScene() {
  return (
    <div className="gate-video">
      <RobotFigure />
      <Waves />
    </div>
  )
}

function DeskScene({ step }: { step: number }) {
  return (
    <ul className="gate-desk">
      {[1, 2].map((staff) => (
        <li key={staff}>
          <NavIcon name="user" />
          {t`พนักงาน ${staff}`}
          <span>{t('ติดสาย')}</span>
        </li>
      ))}
      <li className={step === 2 ? 'gate-ai taken' : 'gate-ai'}>
        <RobotFigure />
        Agent
        {step === 2 ? <Waves /> : <span>{t('พร้อมรับสาย')}</span>}
      </li>
      {step === 1 && (
        <li className="gate-call">
          <NavIcon name="phone" />
          {t('สายใหม่')}
        </li>
      )}
    </ul>
  )
}

interface ChannelSceneProps {
  id: string
  /** เพิ่งเชื่อมต่อ หุ่นยนต์ดีใจ */
  cheer?: boolean
}

/** ภาพจำลองว่าลูกค้าเจอ Agent ตรงไหนของช่องทางนี้ เล่นเป็นเรื่องสั้นสองรอบตอนอยู่ในจอ แล้วหยุดที่ภาพ Agent คุย */
export function ChannelScene({ id, cheer }: ChannelSceneProps) {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  // ปิดการเคลื่อนไหวไว้: หยุดที่ภาพตอน Agent คุย ซึ่งเล่าเรื่องครบที่สุด
  const [step, setStep] = useState(reduced ? 2 : 0)
  const [rounds, setRounds] = useState(1)
  const { ref, inView } = useInView<HTMLDivElement>()
  const stage = useLookAtPointer<HTMLDivElement>()

  useEffect(() => {
    const isLast = step === STEP_TIMES.length - 1
    if (reduced || !inView || (isLast && rounds === ROUNDS)) return
    const next = () => {
      setStep(isLast ? 0 : step + 1)
      if (isLast) setRounds(rounds + 1)
    }
    const timer = setTimeout(next, STEP_TIMES[step] + (step === 0 ? (EXTRA_WAIT[id] ?? 0) : 0))
    return () => clearTimeout(timer)
  }, [id, step, rounds, inView, reduced])

  const mood = cheer && step !== 2 ? 'cheer' : step === 2 ? 'agent' : ''
  return (
    <div ref={ref} className={`gate-scene scene-${id}`} aria-hidden="true">
      <div ref={stage} className={`gate-stage ${mood}`}>
        {id === 'phone' && <PhoneScene step={step} />}
        {id === 'web' && <WebScene step={step} />}
        {id === 'digital-human' && <VideoScene />}
        {id === 'genesys' && <DeskScene step={step} />}
      </div>
      {cheer && (
        <div className="gate-burst">
          {Array.from({ length: 12 }, (_, index) => (
            <i key={index} style={{ rotate: `${index * 30}deg` }} />
          ))}
        </div>
      )}
    </div>
  )
}
