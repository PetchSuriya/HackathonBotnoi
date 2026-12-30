import { useState } from 'react'
import type { CSSProperties } from 'react'
import { EMPTY_SETTINGS, STATUS_LABELS, campaignName, describeSchedule, getCallLimit } from '../data/campaigns'
import type { Campaign, CampaignSettings, CampaignStatus } from '../data/campaigns'
import { CampaignForm } from './CampaignForm'
import { DeleteDialog } from './DeleteDialog'
import { NavIcon } from './Icons'
import { RobotFigure } from './MiniRobot'
import { t } from '../i18n'

const COLORS: Record<CampaignStatus, string> = { draft: 'draft', scheduled: 'second', running: 'total', paused: 'failed', done: 'success' }

interface CampaignsProps {
  campaigns: Campaign[]
  outboundNumbers: string[]
  /** มีสายอื่นใช้อยู่ ว่างคือเริ่มได้ */
  busyReason: string
  onChange: (campaigns: Campaign[]) => void
  notify: (message: string) => void
}

export function Campaigns({ campaigns, outboundNumbers, busyReason, onChange, notify }: CampaignsProps) {
  const [editing, setEditing] = useState<Campaign | null>(null)
  const [deleting, setDeleting] = useState<Campaign | null>(null)

  const isNew = !campaigns.some((item) => item.id === editing?.id)

  const openNew = () =>
    setEditing({
      ...EMPTY_SETTINGS,
      callerNumber: outboundNumbers[0] ?? '',
      id: crypto.randomUUID(),
      status: 'draft',
      called: 0,
      answered: 0,
    })

  const save = (settings: CampaignSettings, status: CampaignStatus) => {
    if (!editing) return
    const saved: Campaign = { ...editing, ...settings, status }
    onChange(isNew ? [saved, ...campaigns] : campaigns.map((item) => (item.id === saved.id ? saved : item)))
    setEditing(null)
    const name = campaignName(saved)
    if (status === 'draft') notify(t`บันทึกร่าง “${name}” แล้ว`)
    else if (status === 'scheduled') notify(t`ตั้งเวลา “${name}” แล้ว (จำลอง ไม่ได้โทรจริง)`)
    else notify(t`“${name}” เริ่มโทรแล้ว (จำลองแบบเร่งเวลา ไม่ได้โทรจริง)`)
  }

  const setStatus = (campaign: Campaign, status: CampaignStatus) =>
    onChange(campaigns.map((item) => (item.id === campaign.id ? { ...item, status } : item)))

  return (
    <div className="campaigns">
      <div className="row between">
        <p className="muted">
          {t('โทรหาลูกค้าหลายคนในครั้งเดียว')} <span className="tag">{t('ฟีเจอร์ของ Growth')}</span> {t('บัญชีตัวอย่างลองใช้ได้ ')}
          <a className="crumb" href="/billing.html">
            {t('ดูแพ็กเกจ →')}
          </a>
        </p>
        <button type="button" className="button primary" onClick={openNew}>
          {t('+ สร้างแคมเปญ')}
        </button>
      </div>

      {campaigns.length ? (
        <div className="calls-container">
        <ul className="campaign-list">
          {campaigns.map((campaign) => {
            const { id, status, called, answered } = campaign
            const name = campaignName(campaign)
            const limit = getCallLimit(campaign)
            const blocked = busyReason || (outboundNumbers.includes(campaign.callerNumber) ? '' : t`เบอร์ ${campaign.callerNumber} ปิดโทรออกอยู่`)
            return (
              <li key={id} className={COLORS[status]}>
                <div className="campaign-top">
                  <div
                    className="campaign-ring"
                    role="meter"
                    aria-label={t`ความคืบหน้าของ ${name}`}
                    aria-valuemin={0}
                    aria-valuemax={limit}
                    aria-valuenow={called}
                    aria-valuetext={t`โทรแล้ว ${called} จาก ${limit} คน`}
                    style={{ '--done': `${limit ? (called / limit) * 100 : 0}%` } as CSSProperties}
                  >
                    {limit ? `${Math.round((called / limit) * 100)}%` : '–'}
                  </div>
                  <div>
                    <span className={`result ${COLORS[status]}`}>
                      <i />
                      {STATUS_LABELS[status]}
                    </span>
                    <h2>{name}</h2>
                  </div>
                </div>
                <dl className="campaign-numbers">
                  <div>
                    <dt>{t('รายชื่อ')}</dt>
                    <dd>{campaign.contacts.length.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt>{t('โทรแล้ว')}</dt>
                    <dd>{called.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt>{t('รับสาย')}</dt>
                    <dd>{answered.toLocaleString()}</dd>
                  </div>
                </dl>
                <p className="campaign-fact">
                  <NavIcon name="agents" />
                  {campaign.agent || t('ยังไม่ได้เลือก Agent')}
                </p>
                <p className="campaign-fact">
                  <NavIcon name="clock" />
                  {describeSchedule(campaign)}
                </p>
                {status === 'done' && limit < campaign.contacts.length && <p className="blocked-reason">{t`หยุดเพราะครบงบ เหลือ ${campaign.contacts.length - limit} คน`}</p>}
                {status === 'paused' && blocked && <p className="blocked-reason">{blocked}</p>}
                <div className="row campaign-foot">
                  {(status === 'draft' || status === 'scheduled') && (
                    <button type="button" className="button" aria-label={t`แก้ไข ${name}`} onClick={() => setEditing(campaign)}>
                      {status === 'draft' ? t('ทำต่อ') : t('แก้ไข')}
                    </button>
                  )}
                  {status === 'running' && (
                    <button type="button" className="button" aria-label={t`หยุดชั่วคราว ${name}`} onClick={() => setStatus(campaign, 'paused')}>
                      {t('หยุดชั่วคราว')}
                    </button>
                  )}
                  {status === 'paused' && (
                    <button type="button" className="button" aria-label={t`โทรต่อ ${name}`} disabled={Boolean(blocked)} onClick={() => setStatus(campaign, 'running')}>
                      {t('โทรต่อ')}
                    </button>
                  )}
                  {status !== 'running' && (
                    <button type="button" className="text-button" aria-label={t`ลบ ${name}`} onClick={() => setDeleting(campaign)}>
                      {t('ลบ')}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
        </div>
      ) : (
        <div className="campaign-empty">
          <RobotFigure />
          <p>{t('ยังไม่มีแคมเปญ กด “สร้างแคมเปญ” เพื่อเริ่ม')}</p>
        </div>
      )}

      {editing && (
        <CampaignForm
          initial={editing}
          isNew={isNew}
          outboundNumbers={outboundNumbers}
          busyReason={busyReason}
          onClose={() => setEditing(null)}
          onSaveDraft={(settings) => save(settings, 'draft')}
          onStart={(settings) => save(settings, settings.start === 'now' ? 'running' : 'scheduled')}
        />
      )}
      {deleting && (
        <DeleteDialog
          name={campaignName(deleting)}
          confirmLabel={t('ลบแคมเปญ')}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onChange(campaigns.filter((item) => item.id !== deleting.id))
            notify(t`ลบ “${campaignName(deleting)}” แล้ว`)
            setDeleting(null)
          }}
        >
          {t('รายชื่อและผลการโทรของแคมเปญนี้จะหายไปด้วย')}
        </DeleteDialog>
      )}
    </div>
  )
}
