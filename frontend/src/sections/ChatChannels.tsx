import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChannelCard } from '../components/ChannelCard'
import { ChatChannelDialog } from '../components/ChatChannelDialog'
import { LineIcon, NavIcon } from '../components/Icons'
import { Select } from '../components/Select'
import { CHAT_CHANNELS } from '../data/chatChannels'
import type { ChatChannel } from '../data/chatChannels'
import { loadChatAgents, saveChatAgents } from '../data/chatbots'
import { useReloadOnReturn } from '../data/storage'

/** Mockup: ยังไม่ได้เชื่อมกับ LINE หรือเว็บไซต์จริง เลือกบอทจากลิงก์ ?agent= ที่มาจากหน้า Chatbots ได้ */
export function ChatChannels() {
  useReloadOnReturn()
  const [agents, setAgents] = useState(loadChatAgents)
  const [agent, setAgent] = useState(() => {
    const linked = new URLSearchParams(window.location.search).get('agent')
    return (agents.find(({ name }) => name === linked) ?? agents[0]).name
  })
  const connections = (agents.find(({ name }) => name === agent) ?? agents[0]).connections
  const [editing, setEditing] = useState<ChatChannel | null>(null)

  const saveConnection = (channel: ChatChannel, value: string) => {
    const next = agents.map((item) => (item.name === agent ? { ...item, connections: { ...connections, [channel.id]: value } } : item))
    setAgents(next)
    saveChatAgents(next)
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
            <Select label="Agent" options={agents.map(({ name }) => name)} value={agent} onChange={setAgent} />
          </div>

          <ul className="channel-cards">
            {CHAT_CHANNELS.map((channel) => {
              const account = connections[channel.id]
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
              current={connections[editing.id]}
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
