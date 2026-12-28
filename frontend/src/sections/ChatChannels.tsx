import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChannelCard } from '../components/ChannelCard'
import { ChatChannelDialog } from '../components/ChatChannelDialog'
import { LineIcon, NavIcon } from '../components/Icons'
import { Select } from '../components/Select'
import { CHAT_AGENTS, CHAT_CHANNELS, INITIAL_CONNECTIONS } from '../data/chatChannels'
import type { ChatChannel } from '../data/chatChannels'

/** Mockup: ยังไม่ได้เชื่อมกับ LINE หรือเว็บไซต์จริง รีเฟรชแล้วกลับเป็นค่าเดิม */
export function ChatChannels() {
  const [connections, setConnections] = useState(INITIAL_CONNECTIONS)
  const [agent, setAgent] = useState(CHAT_AGENTS[0])
  const [editing, setEditing] = useState<ChatChannel | null>(null)

  const saveConnection = (channel: ChatChannel, value: string) => {
    setConnections({ ...connections, [agent]: { ...connections[agent], [channel.id]: value } })
    setEditing(null)
  }

  return (
    <AppShell mode="chat" page="ช่องทาง">
      {(notify) => (
        <>
          <p className="row muted">
            ช่องทาง <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <div className="row between page-head">
            <h1>Agent ตอบแชทได้จากที่ไหนบ้าง</h1>
            <Select label="Agent" options={CHAT_AGENTS} value={agent} onChange={setAgent} />
          </div>

          <ul className="channel-cards">
            {CHAT_CHANNELS.map((channel) => {
              const account = connections[agent][channel.id]
              const action = account ? 'ตั้งค่า' : 'เชื่อมต่อ'
              return (
                <ChannelCard
                  key={channel.id}
                  name={channel.name}
                  description={channel.description}
                  icon={channel.id === 'line' ? <LineIcon /> : <NavIcon name="globe" />}
                  status={account ? 'connected' : 'disconnected'}
                  statusLabel={account ? `เชื่อมแล้ว · ${account}` : 'ยังไม่เชื่อม'}
                >
                  <button
                    type="button"
                    className={account ? 'button' : 'button primary'}
                    aria-label={`${action} ${channel.name}`}
                    onClick={() => setEditing(channel)}
                  >
                    {action}
                  </button>
                </ChannelCard>
              )
            })}
          </ul>

          {editing && (
            <ChatChannelDialog
              channel={editing}
              agent={agent}
              current={connections[agent][editing.id]}
              onCancel={() => setEditing(null)}
              onSave={(value) => {
                saveConnection(editing, value)
                notify(`เชื่อม ${editing.name} ${value} กับ ${agent} แล้ว (จำลอง)`)
              }}
              onDisconnect={() => {
                saveConnection(editing, '')
                notify(`ยกเลิกการเชื่อมต่อ ${editing.name} แล้ว`)
              }}
            />
          )}
        </>
      )}
    </AppShell>
  )
}
