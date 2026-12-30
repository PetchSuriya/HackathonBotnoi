import { useState } from 'react'
import { GUIDE_STEPS, findFinishedSteps, loadGuideOpen, loadMarked, markStep, saveGuideOpen } from '../data/guide'
import type { GuideStepId } from '../data/guide'
import { useReloadOnReturn } from '../data/storage'
import { startTour } from '../data/tour'
import { NavIcon } from './Icons'
import { t } from '../i18n'

const findNext = (done: GuideStepId[]) => GUIDE_STEPS.find((step) => !done.includes(step.id))?.id

/** คู่มือเริ่มต้นทีละขั้น ติ๊กเองเมื่อผู้ใช้ทำขั้นนั้นในหน้าอื่นแล้ว ย่อเหลือแถบเดียวได้ */
export function StartGuide() {
  const [open, setOpen] = useState(loadGuideOpen)
  const [finished] = useState(findFinishedSteps)
  const [marked, setMarked] = useState(loadMarked)
  const done = [...finished, ...marked]
  const [current, setCurrent] = useState<GuideStepId>(() => findNext(done) ?? GUIDE_STEPS[0].id)
  useReloadOnReturn()

  const count = GUIDE_STEPS.filter((step) => done.includes(step.id)).length
  const complete = count === GUIDE_STEPS.length

  const toggleOpen = () => {
    setOpen(!open)
    saveGuideOpen(!open)
  }

  const toggleDone = (id: GuideStepId) => {
    const isDone = marked.includes(id)
    markStep(id, !isDone)
    const next = loadMarked()
    setMarked(next)
    if (!isDone) setCurrent(findNext([...finished, ...next]) ?? id)
  }

  return (
    <section className={open ? 'start-guide open' : 'start-guide'} aria-labelledby="guide-title">
      <div className="guide-head">
        <div>
          <h2 id="guide-title">{complete ? t('ตั้งค่าครบแล้ว Agent พร้อมคุยกับลูกค้า') : t`เริ่มต้นใช้งานใน ${GUIDE_STEPS.length} ขั้น`}</h2>
          {open && !complete && <p className="muted">{t('ทำตามลำดับ ขั้นที่ทำเสร็จแล้วระบบจะติ๊กให้เอง')}</p>}
        </div>
        <p className="guide-count" role="status">
          <span className="guide-bars" aria-hidden="true">
            {GUIDE_STEPS.map((step) => (
              <i key={step.id} className={done.includes(step.id) ? 'done' : undefined} />
            ))}
          </span>
          {t`ทำแล้ว ${count} จาก ${GUIDE_STEPS.length}`}
        </p>
        {!open && !complete && (
          <button type="button" className="button primary" data-tour="start-tour" onClick={() => startTour()}>
            {count ? t('พาทำต่อ') : t('พาทำทีละขั้น')}
          </button>
        )}
        <button type="button" className="text-button" aria-expanded={open} aria-controls="guide-steps" onClick={toggleOpen}>
          {open ? t('ย่อคู่มือ') : t('ดูทุกขั้น')}
        </button>
      </div>

      <ol id="guide-steps" hidden={!open}>
        {GUIDE_STEPS.map((step, index) => {
          const isDone = done.includes(step.id)
          const active = step.id === current
          return (
            <li key={step.id}>
              <button
                type="button"
                className={isDone ? 'guide-step done' : 'guide-step'}
                aria-expanded={active}
                aria-controls={`guide-${step.id}`}
                onClick={() => setCurrent(step.id)}
              >
                <span className="guide-dot">{isDone ? <NavIcon name="check" /> : index + 1}</span>
                <span>{step.title}</span>
                {isDone && <span className="visually-hidden">{t('ทำแล้ว')}</span>}
              </button>
              <div id={`guide-${step.id}`} className="guide-detail" hidden={!active}>
                <span className="guide-icon" aria-hidden="true">
                  <NavIcon name={step.icon} />
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p className="muted">{step.reason}</p>
                  <ol>
                    {step.actions.map(({ text, button }) => (
                      <li key={text}>
                        {text} {button && <b className="guide-key">{button}</b>}
                      </li>
                    ))}
                  </ol>
                  <div className="row">
                    <button type="button" className={isDone ? 'button' : 'button primary'} onClick={() => startTour(step.id)}>
                      {isDone ? t('พาทำอีกครั้ง') : t('พาทำขั้นนี้')}
                    </button>
                    {!finished.includes(step.id) && (
                      <button type="button" className="text-button" onClick={() => toggleDone(step.id)}>
                        {isDone ? t('ยังไม่ได้ทำขั้นนี้') : t('ทำขั้นนี้แล้ว')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
      {open && (
        <p className="guide-chat muted">
          {t('อยากตอบแชทแทนรับสาย?')} <a href="/chatbots.html">{t('ไปสร้างแชทบอท')}</a>
        </p>
      )}
    </section>
  )
}
