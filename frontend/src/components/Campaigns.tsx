import { useState } from 'react'
import { EMPTY_SETTINGS, STATUS_LABELS, campaignName, describeSchedule, getCallLimit } from '../data/campaigns'
import type { Campaign, CampaignSettings, CampaignStatus } from '../data/campaigns'
import { CampaignForm } from './CampaignForm'
import { DeleteDialog } from './DeleteDialog'
import { UsageMeter } from './UsageMeter'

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
    if (status === 'draft') notify(`บันทึกร่าง “${name}” แล้ว`)
    else if (status === 'scheduled') notify(`ตั้งเวลา “${name}” แล้ว (จำลอง ไม่ได้โทรจริง)`)
    else notify(`“${name}” เริ่มโทรแล้ว (จำลองแบบเร่งเวลา ไม่ได้โทรจริง)`)
  }

  const setStatus = (campaign: Campaign, status: CampaignStatus) =>
    onChange(campaigns.map((item) => (item.id === campaign.id ? { ...item, status } : item)))

  return (
    <div className="campaigns">
      <div className="row between">
        <p className="muted">
          โทรหาลูกค้าหลายคนในครั้งเดียว <span className="tag">ฟีเจอร์ของ Growth</span> บัญชีตัวอย่างลองใช้ได้{' '}
          <a className="crumb" href="/billing.html">
            ดูแพ็กเกจ →
          </a>
        </p>
        <button type="button" className="button primary" onClick={openNew}>
          + สร้างแคมเปญ
        </button>
      </div>

      {campaigns.length ? (
        <ul className="campaign-list">
          {campaigns.map((campaign) => {
            const { id, status, called, answered } = campaign
            const name = campaignName(campaign)
            const limit = getCallLimit(campaign)
            const blocked = busyReason || (outboundNumbers.includes(campaign.callerNumber) ? '' : `เบอร์ ${campaign.callerNumber} ปิดโทรออกอยู่`)
            return (
              <li key={id}>
                <div className="row between">
                  <h2>{name}</h2>
                  <span className={`result ${COLORS[status]}`}>
                    <i />
                    {STATUS_LABELS[status]}
                  </span>
                </div>
                <p className="muted">
                  {campaign.agent || 'ยังไม่ได้เลือก Agent'} · {campaign.contacts.length ? `${campaign.contacts.length.toLocaleString()} คน` : 'ยังไม่มีรายชื่อ'} ·{' '}
                  {describeSchedule(campaign)}
                </p>
                {called > 0 || status === 'running' ? (
                  <UsageMeter
                    label="โทรแล้ว"
                    value={called}
                    max={limit}
                    text={`${called} จาก ${limit} คน · รับสาย ${answered}${status === 'done' && limit < campaign.contacts.length ? ` · หยุดเพราะครบงบ เหลือ ${campaign.contacts.length - limit} คน` : ''}`}
                  />
                ) : null}
                {status === 'paused' && blocked && <p className="blocked-reason">{blocked}</p>}
                <div className="row">
                  {(status === 'draft' || status === 'scheduled') && (
                    <button type="button" className="button" aria-label={`แก้ไข ${name}`} onClick={() => setEditing(campaign)}>
                      {status === 'draft' ? 'ทำต่อ' : 'แก้ไข'}
                    </button>
                  )}
                  {status === 'running' && (
                    <button type="button" className="button" aria-label={`หยุดชั่วคราว ${name}`} onClick={() => setStatus(campaign, 'paused')}>
                      หยุดชั่วคราว
                    </button>
                  )}
                  {status === 'paused' && (
                    <button type="button" className="button" aria-label={`โทรต่อ ${name}`} disabled={Boolean(blocked)} onClick={() => setStatus(campaign, 'running')}>
                      โทรต่อ
                    </button>
                  )}
                  {status !== 'running' && (
                    <button type="button" className="text-button" aria-label={`ลบ ${name}`} onClick={() => setDeleting(campaign)}>
                      ลบ
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="campaign-list muted">ยังไม่มีแคมเปญ กด “สร้างแคมเปญ” เพื่อเริ่ม</p>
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
          confirmLabel="ลบแคมเปญ"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onChange(campaigns.filter((item) => item.id !== deleting.id))
            notify(`ลบ “${campaignName(deleting)}” แล้ว`)
            setDeleting(null)
          }}
        >
          รายชื่อและผลการโทรของแคมเปญนี้จะหายไปด้วย
        </DeleteDialog>
      )}
    </div>
  )
}
