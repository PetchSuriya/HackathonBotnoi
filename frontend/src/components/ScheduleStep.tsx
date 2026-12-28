import { CALL_TIMES, START_MODES, TODAY, WEEKDAYS, estimateCampaign } from '../data/campaigns'
import type { CampaignSettings, Issue, StartMode } from '../data/campaigns'
import { BAHT_PER_MINUTE } from '../data/dashboard'
import { ChoiceGroup } from './ChoiceGroup'

interface ScheduleStepProps {
  settings: CampaignSettings
  issues: Issue[]
  onChange: (change: Partial<CampaignSettings>) => void
  /** บันทึกร่างก่อนออกไปหน้าอื่น */
  onLeave: () => void
}

export function ScheduleStep({ settings, issues, onChange, onLeave }: ScheduleStepProps) {
  const estimate = estimateCampaign(settings)
  const issueOf = (field: string) => issues.find((issue) => issue.field === field)
  const errorOf = (field: string) => issueOf(field)?.text ?? ''
  const credit = issueOf('credit')

  return (
    <>
      <h3>เวลาโทร</h3>
      <ChoiceGroup label="เริ่มเมื่อไร" options={START_MODES} value={settings.start} onChange={(id) => onChange({ start: id as StartMode })} />

      {settings.start === 'date' && (
        <label className="field">
          วันเริ่ม
          <input type="date" min={TODAY} value={settings.date} onChange={(event) => onChange({ date: event.target.value })} />
        </label>
      )}
      {settings.start === 'date' && settings.date && <p className="field-error">{errorOf('date')}</p>}
      {settings.start === 'weekly' && (
        <fieldset className="weekdays">
          <legend>โทรซ้ำในวัน</legend>
          {WEEKDAYS.map((day) => (
            <label key={day} className="check">
              <input
                type="checkbox"
                checked={settings.weekdays.includes(day)}
                onChange={(event) =>
                  onChange({ weekdays: event.target.checked ? [...settings.weekdays, day] : settings.weekdays.filter((item) => item !== day) })
                }
              />
              {day}
            </label>
          ))}
        </fieldset>
      )}

      <div className="field-pair">
        <label className="field">
          เริ่มโทรเวลา
          <select value={settings.from} onChange={(event) => onChange({ from: event.target.value })}>
            {CALL_TIMES.map((time) => (
              <option key={time}>{time}</option>
            ))}
          </select>
        </label>
        <label className="field">
          หยุดโทรเวลา
          <select
            value={settings.until}
            aria-invalid={Boolean(issueOf('until'))}
            aria-describedby="until-error"
            onChange={(event) => onChange({ until: event.target.value })}
          >
            {CALL_TIMES.map((time) => (
              <option key={time}>{time}</option>
            ))}
          </select>
        </label>
      </div>
      <p id="until-error" className="field-error" role="alert">
        {errorOf('until')}
      </p>
      <p className="muted field-hint">เวลาไทย นอกช่วงนี้ระบบจะพัก แล้วโทรต่อในช่วงถัดไป</p>

      <h3>งบ</h3>
      <div className="field-pair">
        <label className="field">
          งบสูงสุด (บาท) ไม่บังคับ
          <input
            type="text"
            inputMode="numeric"
            placeholder="เช่น 8000"
            value={settings.budget}
            aria-invalid={Boolean(issueOf('budget'))}
            aria-describedby="budget-error"
            onChange={(event) => onChange({ budget: event.target.value.trim() })}
          />
        </label>
        <label className="field">
          เวลาคุยเฉลี่ย (วินาที)
          <input
            type="text"
            inputMode="numeric"
            value={settings.callSeconds}
            aria-invalid={Boolean(issueOf('callSeconds'))}
            aria-describedby="seconds-error"
            onChange={(event) => onChange({ callSeconds: event.target.value.trim() })}
          />
        </label>
      </div>
      <p id="budget-error" className="field-error" role="alert">
        {errorOf('budget')}
      </p>
      <p id="seconds-error" className="field-error" role="alert">
        {errorOf('callSeconds')}
      </p>

      <div className="estimate" role="status">
        {estimate ? (
          <>
            <p>
              ประมาณการ{settings.start === 'weekly' && 'ต่อรอบ'}: <strong>≈ ฿{Math.round(estimate.cost).toLocaleString()}</strong> · โทร {estimate.calls.toLocaleString()} คน
            </p>
            <p className="muted">
              {estimate.minutes.toLocaleString('th-TH', { maximumFractionDigits: 1 })} นาที × ฿{BAHT_PER_MINUTE} · ใช้เวลาราว {estimate.finish} เพราะโทรได้ทีละ 1 สาย
              ยังไม่รวมการโทรซ้ำ
            </p>
            {estimate.calls < settings.contacts.length && (
              <p>
                งบนี้โทรได้ {estimate.calls.toLocaleString()} จาก {settings.contacts.length.toLocaleString()} คน แล้วจะหยุด
              </p>
            )}
            {estimate.credit === 'maybe' && <p>เครดิตที่เหลือโทรได้ราว {estimate.affordable} คน อาจไม่พอ</p>}
            {credit?.link && (
              <p className="blocked-reason">
                {credit.text}{' '}
                <a href={credit.link.href} onClick={onLeave}>
                  {credit.link.label}
                </a>
              </p>
            )}
          </>
        ) : (
          <p className="muted">{settings.contacts.length ? 'แก้ตัวเลขด้านบนก่อน จึงจะประมาณการได้' : 'ใส่รายชื่อก่อน จึงจะประมาณการได้'}</p>
        )}
      </div>

      <details className="more-settings">
        <summary>การโทรซ้ำและตู้ฝากข้อความ</summary>
        <div className="field-pair">
          <label className="field">
            ไม่รับสาย ให้โทรซ้ำ
            <select value={settings.retries} onChange={(event) => onChange({ retries: event.target.value })}>
              <option value="0">ไม่โทรซ้ำ</option>
              <option value="1">1 ครั้ง</option>
              <option value="2">2 ครั้ง</option>
              <option value="3">3 ครั้ง</option>
            </select>
          </label>
          <label className="field">
            เว้นระยะก่อนโทรซ้ำ
            <select value={settings.retryMinutes} disabled={settings.retries === '0'} onChange={(event) => onChange({ retryMinutes: event.target.value })}>
              <option value="15">15 นาที</option>
              <option value="60">1 ชั่วโมง</option>
              <option value="180">3 ชั่วโมง</option>
            </select>
          </label>
        </div>
        <label className="check">
          <input type="checkbox" checked={settings.skipVoicemail} onChange={(event) => onChange({ skipVoicemail: event.target.checked })} />
          วางสายเมื่อเจอตู้ฝากข้อความ
        </label>
      </details>
    </>
  )
}
