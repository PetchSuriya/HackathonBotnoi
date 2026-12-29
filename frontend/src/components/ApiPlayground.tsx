import { useEffect, useRef, useState } from 'react'
import { BASE_URL, CODE_SAMPLES } from '../data/developers'
import { ChoiceGroup } from './ChoiceGroup'
import { CopyButton } from './CopyButton'
import { PlayIcon } from './Icons'
import { Waveform } from './Waveform'
import { useSeen } from './motion'

type Stage = 'idle' | 'sending' | 'ringing' | 'talking'

/** ขั้นถัดไปและเวลาที่รอ (มิลลิวินาที) */
const NEXT: Partial<Record<Stage, { stage: Stage; after: number }>> = {
  sending: { stage: 'ringing', after: 1000 },
  ringing: { stage: 'talking', after: 2600 },
}

const PHONE_STATUS: Record<Stage, string> = {
  idle: 'รอสาย',
  sending: 'รอสาย',
  ringing: 'สายเข้า',
  talking: 'กำลังคุย',
}

const TOKENS = /("(?:[^"\\]|\\.)*"|`[^`]*`)|\b(await|async|const|new|import|from|curl|fetch|print)\b/g

/** ใส่สีข้อความในเครื่องหมายคำพูดและคำสั่ง */
function highlight(code: string) {
  return code.split(TOKENS).map((part, index) => {
    if (!part) return null
    const kind = index % 3
    return kind === 0 ? part : (
      <span key={index} className={kind === 1 ? 'code-string' : 'code-keyword'}>
        {part}
      </span>
    )
  })
}

/** ส่ง request จำลองแล้วเห็นโทรศัพท์ลูกค้าดัง ไม่ได้เรียก API หรือโทรจริง */
export function ApiPlayground() {
  const { ref, seen } = useSeen<HTMLDivElement>()
  const phone = useRef<HTMLDivElement>(null)
  const [language, setLanguage] = useState(CODE_SAMPLES[0].id)
  const [stage, setStage] = useState<Stage>('idle')
  const sample = CODE_SAMPLES.find(({ id }) => id === language) ?? CODE_SAMPLES[0]
  const hasResponse = stage === 'ringing' || stage === 'talking'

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
          <ChoiceGroup label="ภาษา" options={CODE_SAMPLES} value={language} onChange={setLanguage} />
          <CopyButton key={language} text={sample.code} subject={`โค้ด ${sample.label}`} />
        </div>
        <pre tabIndex={0} role="region" aria-label={`โค้ด ${sample.label}`}>
          <code key={language}>{highlight(sample.code)}</code>
        </pre>
        <div className="code-run">
          <button type="button" className="button primary" disabled={stage === 'sending'} onClick={send}>
            <PlayIcon />
            {stage === 'idle' ? 'ลองส่ง request' : stage === 'sending' ? 'กำลังส่ง…' : 'ส่งอีกครั้ง'}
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
      </div>

      <div className="wire" aria-hidden="true">
        <i />
      </div>

      <div ref={phone} className="phone" aria-hidden="true">
        <p className="phone-status">{PHONE_STATUS[stage]}</p>
        <div className="phone-caller">
          <img src="/favicon.svg" alt="" width="64" height="64" />
        </div>
        <b>น้องบอทน้อย</b>
        <div key={stage} className="phone-body">
          {stage === 'talking' ? (
            <>
              <Waveform bars={22} active />
              <p className="bubble">สวัสดีค่ะ คำสั่งซื้อ A1024 จัดส่งแล้วนะคะ</p>
            </>
          ) : (
            <p>{stage === 'ringing' ? 'เรื่องคำสั่งซื้อ A1024' : 'โทรศัพท์ลูกค้า'}</p>
          )}
        </div>
      </div>
    </div>
  )
}
