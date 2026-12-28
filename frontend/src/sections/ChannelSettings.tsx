import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChannelDialog } from '../components/ChannelDialog'
import { NavIcon } from '../components/Icons'
import { UsageMeter } from '../components/UsageMeter'
import { CONCURRENT_CALLS, INITIAL_CHANNELS, getStatusLabel } from '../data/channels'
import type { Channel } from '../data/channels'

/** Mockup: ยังไม่ได้เชื่อมกับระบบภายนอกจริง รีเฟรชหน้าแล้วกลับเป็นค่าเดิม */
export function ChannelSettings() {
  const [channels, setChannels] = useState(INITIAL_CHANNELS)
  const [editing, setEditing] = useState<Channel | null>(null)
  const { active, max } = CONCURRENT_CALLS

  const updateChannel = (id: string, change: Partial<Channel>) => {
    setChannels(channels.map((channel) => (channel.id === id ? { ...channel, ...change } : channel)))
    setEditing(null)
  }

  return (
    <AppShell page="ช่องทาง">
      {(notify) => (
        <>
          <p className="row muted">
            ช่องทาง <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <h1>Agent รับสายได้จากที่ไหนบ้าง</h1>

          <div className="capacity">
            <UsageMeter label="สายพร้อมกัน (ใช้รวมทุกช่องทาง)" value={active} max={max} text={`${active} จาก ${max} สาย`} />
            <button
              type="button"
              className="button"
              onClick={() => {
                const time = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                notify(`อัปเดตจำนวนสายแล้วเมื่อ ${time}`)
              }}
            >
              รีเฟรช
            </button>
          </div>

          <ul className="channel-cards">
            {channels.map((channel) => (
              <li key={channel.id} className={channel.status}>
                <div className="channel-head">
                  <span className="channel-icon">
                    <NavIcon name={channel.icon} />
                  </span>
                  <div>
                    <h2>{channel.name}</h2>
                    <span className="channel-status">{getStatusLabel(channel)}</span>
                  </div>
                </div>
                <p className="muted">{channel.description}</p>
                {channel.status !== 'soon' && (
                  <button
                    type="button"
                    className={channel.status === 'connected' ? 'button' : 'button primary'}
                    aria-label={`${channel.status === 'connected' ? 'ตั้งค่า' : 'เชื่อมต่อ'} ${channel.name}`}
                    onClick={() => setEditing(channel)}
                  >
                    {channel.status === 'connected' ? 'ตั้งค่า' : 'เชื่อมต่อ'}
                  </button>
                )}
              </li>
            ))}
          </ul>

          {editing && (
            <ChannelDialog
              channel={editing}
              onCancel={() => setEditing(null)}
              onSave={(lines) => {
                updateChannel(editing.id, { lines, status: 'connected' })
                notify(editing.status === 'connected' ? `บันทึก ${editing.name} แล้ว` : `เชื่อมต่อ ${editing.name} แล้ว (จำลอง)`)
              }}
              onDisconnect={() => {
                updateChannel(editing.id, { status: 'disconnected' })
                notify(`ยกเลิกการเชื่อมต่อ ${editing.name} แล้ว`)
              }}
            />
          )}
        </>
      )}
    </AppShell>
  )
}
