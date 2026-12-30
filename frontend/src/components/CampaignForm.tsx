import { useRef, useState } from 'react'
import { STEPS, campaignName, describeSchedule, estimateCampaign, getIssues } from '../data/campaigns'
import type { CampaignSettings } from '../data/campaigns'
import { getPublishedNames } from '../data/agents'
import { ContactsStep } from './ContactsStep'
import { FormDrawer } from './FormDrawer'
import { FormSteps } from './FormSteps'
import { ScheduleStep } from './ScheduleStep'
import { t } from '../i18n'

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
  const [agents] = useState(getPublishedNames)
  const [settings, setSettings] = useState(initial)
  const [step, setStep] = useState(0)
  const [visited, setVisited] = useState<number[]>(isNew ? [0] : STEPS.map((_, index) => index))
  const body = useRef<HTMLDivElement>(null)

  const issues = getIssues(settings, outboundNumbers)
  const waitReason = settings.start === 'now' ? busyReason : ''
  const estimate = estimateCampaign(settings)
  const isComplete = (index: number) => index < REVIEW && visited.includes(index) && !issues.some((issue) => issue.step === index)

  const change = (next: Partial<CampaignSettings>) => setSettings((current) => ({ ...current, ...next }))
  const goTo = (index: number) => {
    setStep(index)
    setVisited((current) => [...new Set([...current, index])])
    body.current?.scrollTo(0, 0)
    body.current?.focus()
  }
  const saveDraft = () => onSaveDraft(settings)

  const review: { label: string; value: string; step: number }[] = [
    { label: t('ชื่อแคมเปญ'), value: settings.name.trim() || t('ยังไม่ได้ตั้ง'), step: 0 },
    { label: 'Agent', value: settings.agent || t('ยังไม่ได้เลือก'), step: 0 },
    { label: t('เบอร์ที่ใช้โทร'), value: settings.callerNumber || t('ยังไม่ได้เลือก'), step: 0 },
    { label: t('รายชื่อ'), value: settings.contacts.length ? t`${settings.contacts.length.toLocaleString()} คน` : t('ยังไม่มี'), step: 1 },
    { label: t('เวลาโทร'), value: describeSchedule(settings), step: 2 },
    {
      label: t('ค่าใช้จ่าย'),
      value: `${estimate ? `≈ ฿${Math.round(estimate.cost).toLocaleString()}` : t('ยังคำนวณไม่ได้')} · ${settings.budget ? t`ไม่เกิน ฿${Number(settings.budget).toLocaleString()}` : t('ไม่จำกัดงบ')}`,
      step: 2,
    },
  ]

  return (
    <FormDrawer
      title={isNew ? t('สร้างแคมเปญ') : t`แก้ไข “${campaignName(initial)}”`}
      isDirty={settings !== initial}
      bodyLabel={t`ขั้นที่ ${step + 1} จาก ${STEPS.length}: ${STEPS[step]}`}
      bodyRef={body}
      onClose={onClose}
      header={<FormSteps labels={STEPS} current={step} isComplete={isComplete} onSelect={goTo} />}
      footer={(close) => (
        <>
          <button type="button" className="button foot-back" onClick={() => (step === 0 ? close() : goTo(step - 1))}>
            {step === 0 ? t('ยกเลิก') : t('ย้อนกลับ')}
          </button>
          <button type="button" className="button" onClick={saveDraft}>
            {t('บันทึกร่าง')}
          </button>
          {step === REVIEW ? (
            <button type="button" className="button primary" disabled={issues.length > 0 || Boolean(waitReason)} onClick={() => onStart(settings)}>
              {settings.start === 'now' ? t('เริ่มโทร') : t('ตั้งเวลาโทร')}
            </button>
          ) : (
            <button type="button" className="button primary" onClick={() => goTo(step + 1)}>
              {step === 1 && !settings.contacts.length ? t('ข้ามไปก่อน') : t('ถัดไป')}
            </button>
          )}
        </>
      )}
    >
      {step === 0 && (
        <>
          <h3>{t('ข้อมูลหลัก')}</h3>
          <label className="field">
            {t('ชื่อแคมเปญ')}
            <input type="text" maxLength={60} placeholder={t('เช่น แจ้งต่ออายุสมาชิก')} value={settings.name} onChange={(event) => change({ name: event.target.value })} />
          </label>
          <label className="field">
            {t('Agent ที่โทร')}
            <select value={settings.agent} onChange={(event) => change({ agent: event.target.value })}>
              <option value="" disabled>
                {t('เลือก agent')}
              </option>
              {agents.map((agent) => (
                <option key={agent}>{agent}</option>
              ))}
            </select>
          </label>
          {outboundNumbers.length ? (
            <label className="field">
              {t('เบอร์ที่ใช้โทร')}
              <select value={outboundNumbers.includes(settings.callerNumber) ? settings.callerNumber : ''} onChange={(event) => change({ callerNumber: event.target.value })}>
                <option value="" disabled>
                  {t('เลือกเบอร์')}
                </option>
                {outboundNumbers.map((number) => (
                  <option key={number}>{number}</option>
                ))}
              </select>
            </label>
          ) : (
            <p className="setup-warning">
              {t('ยังไม่มีเบอร์ที่เปิดโทรออก')}
              <a href="/telephony.html" onClick={saveDraft}>
                {t('บันทึกร่างแล้วไปตั้งค่าเบอร์ →')}
              </a>
            </p>
          )}
        </>
      )}
      {step === 1 && <ContactsStep settings={settings} onChange={change} />}
      {step === 2 && <ScheduleStep settings={settings} issues={issues} onChange={change} onLeave={saveDraft} />}
      {step === REVIEW && (
        <>
          <h3>{t('ตรวจสอบก่อนเริ่ม')}</h3>
          <dl className="review">
            {review.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
                <dd>
                  <button type="button" className="text-button" aria-label={t`แก้${item.label}`} onClick={() => goTo(item.step)}>
                    {t('แก้')}
                  </button>
                </dd>
              </div>
            ))}
          </dl>
          {(issues.length > 0 || waitReason) && (
            <div className="review-issues">
              <strong>{t('ยังเริ่มโทรไม่ได้ แต่บันทึกเป็นร่างได้')}</strong>
              <ul>
                {issues.map((issue) => (
                  <li key={issue.text}>
                    {issue.text}{' '}
                    {issue.link ? (
                      <a href={issue.link.href} onClick={saveDraft}>
                        {issue.link.label}
                      </a>
                    ) : (
                      <button type="button" className="text-button" aria-label={t`ไปแก้: ${issue.text}`} onClick={() => goTo(issue.step)}>
                        {t('ไปแก้')}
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
    </FormDrawer>
  )
}
