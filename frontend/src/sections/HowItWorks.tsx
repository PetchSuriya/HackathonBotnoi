import { useState } from 'react'
import type { ReactNode } from 'react'
import { GuideRobot } from '../components/GuideRobot'
import type { GuidePose } from '../components/GuideRobot'
import { AgentMock, ConnectMock, KnowledgeMock, TestMock } from '../components/Mockups'
import { useLookAtPointer, useScrollSteps, useSeen } from '../components/motion'
import { STEPS } from '../data/content'
import { t } from '../i18n'

// เรียงตาม STEPS: ภาพหน้าจอ และท่าของหุ่นยนต์ (ชื่อ class ใน index.css)
const SCENES: { Mock: () => ReactNode; pose: GuidePose }[] = [
  { Mock: AgentMock, pose: 'greet' },
  { Mock: KnowledgeMock, pose: 'customer' },
  { Mock: TestMock, pose: 'agent' },
  { Mock: ConnectMock, pose: 'cheer' },
]

// จอที่เตี้ยกว่านี้ใส่ทั้งส่วนไม่พอ
const PIN_QUERY = '(min-width: 961px) and (min-height: 580px), (max-width: 960px) and (min-height: 780px)'

/**
 * ตรึงไว้กับจอแล้วเปลี่ยนทีละขั้นตามการเลื่อน
 * จอเตี้ยเกินจะเล่นให้ดูเองหนึ่งรอบแทน หยุดเมื่อชี้หรือกดเลือกขั้นเอง
 */
export function HowItWorks() {
  const { ref, seen } = useSeen<HTMLDivElement>(0.35)
  const [active, setActive] = useState(0)
  const [isAuto, setIsAuto] = useState(true)
  const guide = useLookAtPointer<HTMLDivElement>()
  const { ref: track, pinned, scrollToStep } = useScrollSteps(STEPS.length, PIN_QUERY, setActive)
  const { Mock, pose } = SCENES[active]

  const showNext = () => {
    if (active + 1 < STEPS.length) setActive(active + 1)
    else setIsAuto(false)
  }

  return (
    <section id="how" className="how">
      <div ref={track} className={pinned ? 'container track pinned' : 'container track'}>
        <div className="pin">
          <h2>{t('4 ขั้น จากเอกสาร สู่เสียงที่พร้อมรับสาย')}</h2>
          <div ref={ref} className="walkthrough">
            <ol className="steps">
              {STEPS.map((step, index) => (
                <li key={step.title} className={index < active ? 'done' : undefined} aria-current={index === active ? 'step' : undefined}>
                  <span className="step-number">{index + 1}</span>
                  <div>
                    <h3>
                      <button
                        type="button"
                        onClick={() => {
                          if (pinned) return scrollToStep(index)
                          setActive(index)
                          setIsAuto(false)
                        }}
                      >
                        {step.title}
                      </button>
                    </h3>
                    <p className="muted">{step.description}</p>
                  </div>
                  {index === active && pinned && <span className="step-scroll" />}
                  {/* แถบเวลาเต็มแล้วไปขั้นถัดไป ถ้าตั้งเครื่องให้ลดการเคลื่อนไหวจะไม่เล่นเอง */}
                  {index === active && !pinned && isAuto && seen && <span className="step-time" onAnimationEnd={showNext} />}
                </li>
              ))}
            </ol>

            <div className="stage">
              <div ref={guide} className={`guide ${pose}`}>
                <p key={active} className="guide-says">
                  {STEPS[active].guide}
                </p>
                <GuideRobot pose={pose} />
              </div>
              {/* เปลี่ยน key เพื่อให้ภาพเล่นใหม่ทุกครั้งที่เปลี่ยนขั้น */}
              <Mock key={active} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
