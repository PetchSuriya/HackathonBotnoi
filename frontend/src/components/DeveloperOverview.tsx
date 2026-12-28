import { useRef, useState } from 'react'
import { BASE_URL, CODE_SAMPLES, CREDENTIALS, DOCS } from '../data/developers'
import { ChoiceGroup } from './ChoiceGroup'
import { CopyButton } from './CopyButton'

const STEPS = [
  { target: 'keys', title: 'สร้าง API key', detail: 'ใช้ยืนยันตัวตนทุกครั้งที่เรียก API', action: 'ไปที่ API Keys' },
  { target: 'code', title: 'ส่ง request แรก', detail: 'คัดลอกโค้ดตัวอย่างแล้วใส่ key ของคุณ', action: 'ดูโค้ดตัวอย่าง' },
  { target: 'log', title: 'เช็กใน Request Log', detail: 'ดูว่าสำเร็จไหม และผิดตรงไหน', action: 'เปิด Request Log' },
] as const

interface DeveloperOverviewProps {
  onOpenTab: (tab: 'keys' | 'log') => void
  onOpenDoc: (name: string) => void
}

export function DeveloperOverview({ onOpenTab, onOpenDoc }: DeveloperOverviewProps) {
  const [language, setLanguage] = useState(CODE_SAMPLES[0].id)
  const codeHeading = useRef<HTMLHeadingElement>(null)
  const sample = CODE_SAMPLES.find((item) => item.id === language) ?? CODE_SAMPLES[0]

  const openStep = (target: (typeof STEPS)[number]['target']) => {
    if (target !== 'code') return onOpenTab(target)
    codeHeading.current?.focus({ preventScroll: true })
    codeHeading.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <section className="dev-start" aria-labelledby="start-heading">
        <h2 id="start-heading">เริ่มใน 3 ขั้น</h2>
        <ol>
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <h3>
                {index + 1} {step.title}
              </h3>
              <p className="muted">{step.detail}</p>
              <button type="button" className="text-button" onClick={() => openStep(step.target)}>
                {step.action} →
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="dev-code" aria-labelledby="code-heading">
        <h2 id="code-heading" ref={codeHeading} tabIndex={-1}>
          โค้ดตัวอย่าง: สั่งให้ Agent โทรออก
        </h2>
        <ChoiceGroup label="ภาษา" options={CODE_SAMPLES} value={language} onChange={setLanguage} />
        <div className="code-box">
          <div className="code-bar">
            <p>
              <span className="muted">Base URL</span> <code>{BASE_URL}</code>
            </p>
            <CopyButton key={language} text={sample.code} subject={`โค้ด ${sample.label}`} />
          </div>
          <pre tabIndex={0} role="region" aria-label={`โค้ด ${sample.label}`}>
            <code>{sample.code}</code>
          </pre>
        </div>
      </section>

      <section className="dev-credentials" aria-labelledby="credential-heading">
        <h2 id="credential-heading">ใช้ credential ไหน?</h2>
        <dl>
          {CREDENTIALS.map((item) => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd className="muted">{item.use}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="row dev-docs">
        <span className="muted">เอกสาร:</span>
        {DOCS.map((name) => (
          <button key={name} type="button" className="text-button" onClick={() => onOpenDoc(name)}>
            {name}
          </button>
        ))}
      </p>
    </>
  )
}
