import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChannelDialog } from '../components/ChannelDialog'
import { ChannelScene } from '../components/ChannelScene'
import { NavIcon } from '../components/Icons'
import { CONCURRENT_CALLS, INITIAL_CHANNELS, PHONE_ID, getStatusLabel } from '../data/channels'
import type { Channel } from '../data/channels'
import { useReloadOnReturn } from '../data/storage'
import { loadNumbers } from '../data/telephony'
import { LOCALE, t } from '../i18n'

// จำนวนเบอร์มาจากหน้าตั้งค่าเบอร์โทรศัพท์
const getChannels = () =>
  INITIAL_CHANNELS.map((channel): Channel => {
    if (channel.id !== PHONE_ID) return channel
    const lines = loadNumbers().map(({ number, agent }) => ({ label: number, agent }))
    return { ...channel, lines, status: lines.length ? 'connected' : 'disconnected' }
  })

/** Mockup: ยังไม่ได้เชื่อมกับระบบภายนอกจริง รีเฟรชหน้าแล้วกลับเป็นค่าเดิม */
export function ChannelSettings() {
  const [channels, setChannels] = useState(getChannels)
  const [editing, setEditing] = useState<Channel | null>(null)
  /** ช่องทางที่เพิ่งเปิด ให้หุ่นยนต์ดีใจ */
  const [opened, setOpened] = useState('')
  useReloadOnReturn()

  const { active, max } = CONCURRENT_CALLS
  const usable = channels.filter((channel) => channel.status !== 'soon')
  const open = usable.filter((channel) => channel.status === 'connected').length

  const updateChannel = (id: string, change: Partial<Channel>) => {
    setChannels(channels.map((channel) => (channel.id === id ? { ...channel, ...change } : channel)))
    setEditing(null)
  }

  return (
    <AppShell page={t('ช่องทาง')} width="wide">
      {(notify) => (
        <>
          <p className="row muted">
            {t('ช่องทาง')} <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="row between page-head">
            <div>
              <h1>{t('Agent รับสายได้จากที่ไหนบ้าง')}</h1>
              <p className="muted">
                {t`เปิดรับสายอยู่ ${open} จาก ${usable.length} ช่องทาง`}
              </p>
            </div>
            <div className="call-slots">
              <ul aria-hidden="true">
                {Array.from({ length: max }, (_, index) => (
                  <li key={index} className={index < active ? 'busy' : undefined}>
                    <NavIcon name="phone" />
                  </li>
                ))}
              </ul>
              <p>
                <strong>
                  {t`กำลังคุย ${active} จาก ${max} สาย`}
                </strong>
                <span className="muted">{t('ใช้รวมกันทุกช่องทาง')}</span>
              </p>
              <button
                type="button"
                className="text-button"
                aria-label={t('รีเฟรชจำนวนสาย')}
                onClick={() => {
                  const time = new Date().toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                  notify(t`อัปเดตจำนวนสายแล้วเมื่อ ${time}`)
                }}
              >
                {t('รีเฟรช')}
              </button>
            </div>
          </div>

          <div className="calls-container">
            <ul className="gates">
              {channels.map((channel) => {
                const connected = channel.status === 'connected'
                const isPhone = channel.id === PHONE_ID
                const action = connected ? t('ตั้งค่า') : isPhone ? t('เพิ่มเบอร์') : t('เชื่อมต่อ')
                const button = {
                  className: connected ? 'button' : 'button primary',
                  'aria-label': `${action} ${channel.name}`,
                }
                return (
                  <li key={channel.id} className={`gate ${channel.status} ${isPhone ? 'gate-main' : ''}`}>
                    <ChannelScene id={channel.id} cheer={connected && opened === channel.id} />
                    <div className="gate-info">
                      <p className="gate-status">{isPhone && !connected ? t('ยังไม่มีเบอร์') : getStatusLabel(channel)}</p>
                      <h2>{channel.name}</h2>
                      <p className="muted">{channel.description}</p>
                      {connected && (
                        <ul className="gate-lines">
                          {channel.lines.map((line) => (
                            <li key={line.label}>
                              <span>{isPhone ? line.label : t('สายเข้า')}</span>
                              <i aria-hidden="true" />
                              <span className="visually-hidden">{t('รับโดย')}</span>
                              <b>
                                <NavIcon name="agents" />
                                {line.agent}
                              </b>
                            </li>
                          ))}
                        </ul>
                      )}
                      {isPhone ? (
                        <a {...button} href="/telephony.html">
                          {action}
                        </a>
                      ) : (
                        channel.status !== 'soon' && (
                          <button {...button} type="button" onClick={() => setEditing(channel)}>
                            {action}
                          </button>
                        )
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          {editing && (
            <ChannelDialog
              channel={editing}
              onCancel={() => setEditing(null)}
              onSave={(lines) => {
                updateChannel(editing.id, { lines, status: 'connected' })
                if (editing.status !== 'connected') setOpened(editing.id)
                notify(editing.status === 'connected' ? t`บันทึก ${editing.name} แล้ว` : t`เชื่อมต่อ ${editing.name} แล้ว (จำลอง)`)
              }}
              onDisconnect={() => {
                updateChannel(editing.id, { status: 'disconnected' })
                notify(t`ยกเลิกการเชื่อมต่อ ${editing.name} แล้ว`)
              }}
            />
          )}
        </>
      )}
    </AppShell>
  )
}
