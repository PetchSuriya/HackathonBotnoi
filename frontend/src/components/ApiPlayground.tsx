import { useEffect, useRef, useState } from 'react'
import { BASE_URL, CODE_SAMPLES } from '../data/developers'
import { ChoiceGroup } from './ChoiceGroup'
import { CodeText } from './CodeText'
import { CopyButton } from './CopyButton'
import { PlayIcon } from './Icons'
import { Waveform } from './Waveform'
import { useSeen } from './motion'
import { t } from '../i18n'

type Stage = 'idle' | 'sending' | 'ringing' | 'talking' | 'ended'

/** ขั้นถัดไปและเวลาที่รอ (มิลลิวินาที) */
const NEXT: Partial<Record<Stage, { stage: Stage; after: number }>> = {
  sending: { stage: 'ringing', after: 1000 },
  ringing: { stage: 'talking', after: 2600 },
  talking: { stage: 'ended', after: 4600 },
}

const PHONE_STATUS: Record<Stage, string> = {
  idle: t('รอสาย'),
  sending: t('รอสาย'),
  ringing: t('สายเข้า'),
  talking: t('กำลังคุย'),
  ended: t('จบสายแล้ว'),
}

const STEPS: { stage: Stage; label: string }[] = [
  { stage: 'sending', label: t('ส่ง request') },
  { stage: 'ringing', label: t('โทรศัพท์ดัง') },
  { stage: 'talking', label: t('กำลังคุย') },
  { stage: 'ended', label: t('จบสาย') },
]

/** ค่าที่เน้นทั้งในโค้ดและในคำพูดของบอท ให้เห็นว่าเป็นข้อมูลเดียวกัน */
const ORDER_ID = 'A1024'

/** ส่ง request จำลองแล้วเห็นโทรศัพท์ลูกค้าดัง ไม่ได้เรียก API หรือโทรจริง */
export function ApiPlayground() {
  const { ref, seen } = useSeen<HTMLDivElement>()
  const phone = useRef<HTMLDivElement>(null)
  const [language, setLanguage] = useState<string>(CODE_SAMPLES[0].id)
  const [stage, setStage] = useState<Stage>('idle')
  const sample = CODE_SAMPLES.find(({ id }) => id === language) ?? CODE_SAMPLES[0]
  const step = STEPS.findIndex((item) => item.stage === stage)
  const hasResponse = step > 0
  const answered = stage === 'talking' || stage === 'ended'

  // เล่นให้ดูหนึ่งรอบเมื่อเลื่อนมาถึง
  useEffect(() => {
    if (!seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setStage((current) => (current === 'idle' ? 'sending' : current)), 900)
    return () => clearTimeout(timer)
  }, [seen])

  useEffect(() => {
    const next = NEXT[stage]
    if (!next) return
    const timer = setTimeout(() => setStage(next.stage), next.after)
    return () => clearTimeout(timer)
  }, [stage])

  const send = () => {
    setStage('sending')
    // จอแคบโทรศัพท์อยู่ใต้โค้ด เลื่อนลงเท่าที่จำเป็น
    phone.current?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <div ref={ref} className={`playground ${stage}`}>
      <div className="code-window">
        <div className="code-tabs">
          <ChoiceGroup label={t('ภาษา')} options={CODE_SAMPLES} value={language} onChange={setLanguage} />
          <CopyButton key={language} text={sample.code} subject={t`โค้ด ${sample.label}`} />
        </div>
        <pre tabIndex={0} role="region" aria-label={t`โค้ด ${sample.label}`}>
          <code key={language}>
            <CodeText code={sample.code} mark={ORDER_ID} />
          </code>
        </pre>
        <div className="code-run">
          <button type="button" className="button primary" disabled={stage === 'sending'} onClick={send}>
            <PlayIcon />
            {stage === 'idle' ? t('ลองส่ง request') : stage === 'sending' ? t('กำลังส่ง…') : t('ส่งอีกครั้ง')}
          </button>
          <p role="status">
            {hasResponse ? (
              <>
                <b>201 Created</b> {'{ "status": "ringing" }'}
              </>
            ) : (
              `POST ${BASE_URL.replace('https://', '')}/calls`
            )}
          </p>
        </div>
        <ol className="call-steps" aria-hidden="true">
          {STEPS.map(({ stage: id, label }, index) => (
            <li key={id} className={index < step || stage === 'ended' ? 'done' : index === step ? 'now' : undefined}>
              {label}
            </li>
          ))}
        </ol>
      </div>

      <div className="wire" aria-hidden="true">
        <i />
      </div>

      <div ref={phone} className="phone" aria-hidden="true">
        <p className="phone-status">{PHONE_STATUS[stage]}</p>
        <div className="phone-caller">
          <img src="/favicon.svg" alt="" width="64" height="64" />
        </div>
        <b>{t('น้องบอทน้อย')}</b>
        <div key={answered ? 'call' : stage} className="phone-body">
          {answered ? (
            <>
              <Waveform bars={22} active={stage === 'talking'} />
              <p className="bubble">
                {t('สวัสดีค่ะ คำสั่งซื้อ')} <mark>{ORDER_ID}</mark> {t`จัด${'\u2060'}ส่งแล้วนะคะ`}
              </p>
              <p className="bubble mine">{t('ขอบคุณครับ')}</p>
            </>
          ) : (
            <p>{stage === 'ringing' ? t`เรื่องคำสั่งซื้อ ${ORDER_ID}` : t('โทรศัพท์ลูกค้า')}</p>
          )}
        </div>
      </div>
    </div>
  )
}
