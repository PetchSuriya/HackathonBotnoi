import { useEffect, useRef, useState } from 'react'
import { STEPS, campaignName, describeSchedule, estimateCampaign, getIssues } from '../data/campaigns'
import type { CampaignSettings } from '../data/campaigns'
import { AGENTS } from '../data/dashboard'
import { ContactsStep } from './ContactsStep'
import { Dialog } from './Dialog'
import { ScheduleStep } from './ScheduleStep'

const REVIEW = STEPS.length - 1

interface CampaignFormProps {
  initial: CampaignSettings
  isNew: boolean
  /** เบอร์ที่เปิดโทรออกแล้ว */
  outboundNumbers: string[]
  /** เหตุผลที่ยังเริ่มทันทีไม่ได้ ว่างคือเริ่มได้ */
  busyReason: string
  onClose: () => void
  onSaveDraft: (settings: CampaignSettings) => void
  onStart: (settings: CampaignSettings) => void
}

/** ฟอร์มแคมเปญ 4 ขั้น ไปขั้นไหนก่อนก็ได้ และตรวจความครบในขั้นสุดท้าย */
export function CampaignForm({ initial, isNew, outboundNumbers, busyReason, onClose, onSaveDraft, onStart }: CampaignFormProps) {
  const [settings, setSettings] = useState(initial)
  const [step, setStep] = useState(0)
  const [visited, setVisited] = useState<number[]>(isNew ? [0] : STEPS.map((_, index) => index))
  const [confirming, setConfirming] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const stayButton = useRef<HTMLButtonElement>(null)

  const issues = getIssues(settings, outboundNumbers)
  const waitReason = settings.start === 'now' ? busyReason : ''
  const estimate = estimateCampaign(settings)
  const isDirty = settings !== initial
  const isComplete = (index: number) => index < REVIEW && visited.includes(index) && !issues.some((issue) => issue.step === index)

  const change = (next: Partial<CampaignSettings>) => setSettings((current) => ({ ...current, ...next }))
  const goTo = (index: number) => {
    setStep(index)
    setVisited((current) => [...new Set([...current, index])])
    setConfirming(false)
    body.current?.scrollTo(0, 0)
    body.current?.focus()
  }
  const close = () => (isDirty ? setConfirming(true) : onClose())
  const saveDraft = () => onSaveDraft(settings)

  useEffect(() => {
    if (confirming) stayButton.current?.focus()
  }, [confirming])

  const review: { label: string; value: string; step: number }[] = [
    { label: 'ชื่อแคมเปญ', value: settings.name.trim() || 'ยังไม่ได้ตั้ง', step: 0 },
    { label: 'Agent', value: settings.agent || 'ยังไม่ได้เลือก', step: 0 },
    { label: 'เบอร์ที่ใช้โทร', value: settings.callerNumber || 'ยังไม่ได้เลือก', step: 0 },
    { label: 'รายชื่อ', value: settings.contacts.length ? `${settings.contacts.length.toLocaleString()} คน` : 'ยังไม่มี', step: 1 },
    { label: 'เวลาโทร', value: describeSchedule(settings), step: 2 },
    {
      label: 'ค่าใช้จ่าย',
      value: `${estimate ? `≈ ฿${Math.round(estimate.cost).toLocaleString()}` : 'ยังคำนวณไม่ได้'} · ${settings.budget ? `ไม่เกิน ฿${Number(settings.budget).toLocaleString()}` : 'ไม่จำกัดงบ'}`,
      step: 2,
    },
  ]

  return (
    <Dialog drawer title={isNew ? 'สร้างแคมเปญ' : `แก้ไข “${campaignName(initial)}”`} onClose={close}>
      <button type="button" className="side-toggle drawer-close" aria-label="ปิด" onClick={close}>
        <span aria-hidden="true">✕</span>
      </button>
      <ol className="campaign-steps">
        {STEPS.map((label, index) => (
          <li key={label}>
            <button type="button" className="button" aria-current={index === step ? 'step' : undefined} onClick={() => goTo(index)}>
              <span aria-hidden="true">{isComplete(index) ? '✓' : index + 1}</span> {label}
              {isComplete(index) && <span className="visually-hidden"> ครบแล้ว</span>}
            </button>
          </li>
        ))}
      </ol>

      <div ref={body} className="drawer-body" role="group" aria-label={`ขั้นที่ ${step + 1} จาก ${STEPS.length}: ${STEPS[step]}`} tabIndex={-1}>
        {step === 0 && (
          <>
            <h3>ข้อมูลหลัก</h3>
            <label className="field">
              ชื่อแคมเปญ
              <input type="text" maxLength={60} placeholder="เช่น แจ้งต่ออายุสมาชิก" value={settings.name} onChange={(event) => change({ name: event.target.value })} />
            </label>
            <label className="field">
              Agent ที่โทร
              <select value={settings.agent} onChange={(event) => change({ agent: event.target.value })}>
                <option value="" disabled>
                  เลือก agent
                </option>
                {AGENTS.map((agent) => (
                  <option key={agent}>{agent}</option>
                ))}
              </select>
            </label>
            {outboundNumbers.length ? (
              <label className="field">
                เบอร์ที่ใช้โทร
                <select value={outboundNumbers.includes(settings.callerNumber) ? settings.callerNumber : ''} onChange={(event) => change({ callerNumber: event.target.value })}>
                  <option value="" disabled>
                    เลือกเบอร์
                  </option>
                  {outboundNumbers.map((number) => (
                    <option key={number}>{number}</option>
                  ))}
                </select>
              </label>
            ) : (
              <p className="setup-warning">
                ยังไม่มีเบอร์ที่เปิดโทรออก
                <a href="/telephony.html" onClick={saveDraft}>
                  บันทึกร่างแล้วไปตั้งค่าเบอร์ →
                </a>
              </p>
            )}
          </>
        )}
        {step === 1 && <ContactsStep settings={settings} onChange={change} />}
        {step === 2 && <ScheduleStep settings={settings} issues={issues} onChange={change} onLeave={saveDraft} />}
        {step === REVIEW && (
          <>
            <h3>ตรวจสอบก่อนเริ่ม</h3>
            <dl className="review">
              {review.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                  <dd>
                    <button type="button" className="text-button" aria-label={`แก้${item.label}`} onClick={() => goTo(item.step)}>
                      แก้
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
            {(issues.length > 0 || waitReason) && (
              <div className="review-issues">
                <strong>ยังเริ่มโทรไม่ได้ แต่บันทึกเป็นร่างได้</strong>
                <ul>
                  {issues.map((issue) => (
                    <li key={issue.text}>
                      {issue.text}{' '}
                      {issue.link ? (
                        <a href={issue.link.href} onClick={saveDraft}>
                          {issue.link.label}
                        </a>
                      ) : (
                        <button type="button" className="text-button" aria-label={`ไปแก้: ${issue.text}`} onClick={() => goTo(issue.step)}>
                          ไปแก้
                        </button>
                      )}
                    </li>
                  ))}
                  {waitReason && <li>{waitReason}</li>}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      {confirming ? (
        <div className="drawer-foot" role="alertdialog" aria-label="ยังไม่ได้บันทึก">
          <strong>ยังไม่ได้บันทึก จะปิดเลยไหม?</strong>
          <button ref={stayButton} type="button" className="button" onClick={() => setConfirming(false)}>
            กลับไปแก้ต่อ
          </button>
          <button type="button" className="button danger" onClick={onClose}>
            ปิดโดยไม่บันทึก
          </button>
        </div>
      ) : (
        <div className="drawer-foot">
          <button type="button" className="button foot-back" onClick={() => (step === 0 ? close() : goTo(step - 1))}>
            {step === 0 ? 'ยกเลิก' : 'ย้อนกลับ'}
          </button>
          <button type="button" className="button" onClick={saveDraft}>
            บันทึกร่าง
          </button>
          {step === REVIEW ? (
            <button type="button" className="button primary" disabled={issues.length > 0 || Boolean(waitReason)} onClick={() => onStart(settings)}>
              {settings.start === 'now' ? 'เริ่มโทร' : 'ตั้งเวลาโทร'}
            </button>
          ) : (
            <button type="button" className="button primary" onClick={() => goTo(step + 1)}>
              {step === 1 && !settings.contacts.length ? 'ข้ามไปก่อน' : 'ถัดไป'}
            </button>
          )}
        </div>
      )}
    </Dialog>
  )
}
