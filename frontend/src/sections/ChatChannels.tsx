import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChannelCard } from '../components/ChannelCard'
import { ChatChannelDialog } from '../components/ChatChannelDialog'
import { LineIcon, NavIcon } from '../components/Icons'
import { Select } from '../components/Select'
import { CHAT_CHANNELS, INITIAL_CONNECTIONS } from '../data/chatChannels'
import type { ChatChannel, Connections } from '../data/chatChannels'
import { loadChatAgents } from '../data/chatbots'
import { useReloadOnReturn } from '../data/storage'

const NOT_CONNECTED: Connections = { line: '', website: '' }

/** Mockup: ยังไม่ได้เชื่อมกับ LINE หรือเว็บไซต์จริง รีเฟรชแล้วกลับเป็นค่าเดิม */
export function ChatChannels() {
  const [connections, setConnections] = useState(INITIAL_CONNECTIONS)
  const [agents] = useState(loadChatAgents)
  const [{ id, name: agent }, setAgent] = useState(agents[0])
  const [editing, setEditing] = useState<ChatChannel | null>(null)

  const current = connections[id] ?? NOT_CONNECTED

  useReloadOnReturn()

  const saveConnection = (channel: ChatChannel, value: string) => {
    setConnections({ ...connections, [id]: { ...current, [channel.id]: value } })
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
            <Select label="Agent" options={agents.map((item) => item.name)} value={agent} onChange={(name) => setAgent(agents.find((item) => item.name === name) ?? agents[0])} />
          </div>

          <ul className="channel-cards">
            {CHAT_CHANNELS.map((channel) => {
              const account = current[channel.id]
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
              current={current[editing.id]}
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
