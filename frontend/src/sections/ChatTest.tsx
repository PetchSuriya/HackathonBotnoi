import { useEffect, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { Select } from '../components/Select'
import { loadChatAgents } from '../data/chatbots'
import { useReloadOnReturn } from '../data/storage'
import { INITIAL_CHATS, getReply, getSuggestions } from '../data/chatTest'
import type { ChatLine, TestChat } from '../data/chatTest'

const REPLY_DELAY = 700

/** เลือก agent จากลิงก์ ?agent= ที่มาจากหน้า Chatbots */
function getInitialAgent() {
  const agents = loadChatAgents()
  const id = new URLSearchParams(window.location.search).get('agent')
  return agents.find((agent) => agent.id === id) ?? agents[0]
}

const createChat = (agent: string): TestChat => ({ id: crypto.randomUUID(), agent, title: '', lines: [] })

/** agent ที่เพิ่งสร้างยังไม่มีประวัติ จึงเริ่มด้วยแชทว่าง */
const getInitialChats = () => [
  ...INITIAL_CHATS,
  ...loadChatAgents()
    .filter((agent) => !INITIAL_CHATS.some((chat) => chat.agent === agent.id))
    .map((agent) => createChat(agent.id)),
]

/** Mockup: คำตอบกำหนดไว้ล่วงหน้า ไม่ได้เรียก agent หรือเครื่องมือจริง */
export function ChatTest() {
  const [chats, setChats] = useState(getInitialChats)
  const [agents] = useState(loadChatAgents)
  const [{ id: agentId, name: agent }, setAgent] = useState(getInitialAgent)
  const [activeId, setActiveId] = useState(() => chats.find((chat) => chat.agent === agentId)?.id)
  const [message, setMessage] = useState('')
  const log = useRef<HTMLUListElement>(null)
  const input = useRef<HTMLInputElement>(null)

  const agentChats = chats.filter((chat) => chat.agent === agentId)
  const active = agentChats.find((chat) => chat.id === activeId) ?? agentChats[0]
  const waiting = active.lines.at(-1)?.from === 'user'

  useReloadOnReturn()

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [active.id, active.lines.length])

  const addLine = (id: string, line: ChatLine) =>
    setChats((current) =>
      current.map((chat) => (chat.id === id ? { ...chat, title: chat.title || line.text, lines: [...chat.lines, line] } : chat)),
    )

  const send = (text: string) => {
    input.current?.focus()
    if (!text.trim() || waiting) return
    addLine(active.id, { from: 'user', text: text.trim() })
    setMessage('')
    setTimeout(() => addLine(active.id, getReply(agentId, text)), REPLY_DELAY)
  }

  const startNewChat = () => {
    // มีแชทว่างอยู่แล้วก็ใช้อันนั้น ไม่สร้างซ้ำ
    const empty = agentChats.find((chat) => !chat.lines.length)
    const chat = empty ?? createChat(agentId)
    if (!empty) setChats([chat, ...chats])
    setActiveId(chat.id)
    setMessage('')
    input.current?.focus()
  }

  return (
    <AppShell mode="chat" page="Chat test">
      <p className="row muted">
        Chat test <span className="tag">ข้อมูลจำลอง</span>
      </p>
      <div className="row between page-head">
        <h1>ทดสอบแชท</h1>
        <Select
          label="Agent"
          options={agents.map((item) => item.name)}
          value={agent}
          onChange={(name) => {
            setAgent(agents.find((item) => item.name === name) ?? agents[0])
            setMessage('')
          }}
        />
      </div>

      <div className="calls-container">
        <div className="chat-test">
          <section className="test-history" aria-labelledby="history-heading">
            <button type="button" className="button primary" onClick={startNewChat}>
              + แชทใหม่
            </button>
            <h2 id="history-heading">ประวัติ (เฉพาะครั้งนี้)</h2>
            <ul>
              {agentChats.map((chat) => (
                <li key={chat.id}>
                  <button
                    type="button"
                    aria-current={chat === active ? 'true' : undefined}
                    onClick={() => {
                      setActiveId(chat.id)
                      setMessage('')
                    }}
                  >
                    {chat.title || 'แชทใหม่'}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="test-chat" aria-label={`แชทกับ ${agent}`}>
            <p className="setup-warning">
              <span>
                <span aria-hidden="true">⚠ </span>
                เครื่องมือทำงานจริง อาจเปลี่ยนข้อมูลจริงได้ · แชททดสอบไม่เสียเครดิตและไม่ขึ้นใน Analysis
              </span>
            </p>
            {!active.lines.length && (
              <div className="test-empty">
                <p>ลองถามแบบที่ลูกค้าจะถาม {agent}</p>
                <div className="row center">
                  {getSuggestions(agentId).map((question) => (
                    <button key={question} type="button" className="button" onClick={() => send(question)}>
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <ul key={active.id} ref={log} className="call-lines" role="log" aria-label="บทสนทนา" tabIndex={0} hidden={!active.lines.length}>
              {active.lines.map((line, index) => (
                <li key={index} className={line.from === 'user' ? 'mine' : undefined}>
                  <span className="muted">{line.from === 'user' ? 'คุณ' : agent}</span>
                  <p>{line.text}</p>
                  {line.tool && <span className="muted">ใช้เครื่องมือ: {line.tool}</span>}
                </li>
              ))}
              {waiting && <li className="muted">{agent} กำลังพิมพ์…</li>}
            </ul>
            <form
              className="build-form"
              onSubmit={(event) => {
                event.preventDefault()
                send(message)
              }}
            >
              <input
                ref={input}
                type="text"
                aria-label="ข้อความ"
                placeholder="พิมพ์ข้อความ..."
                autoComplete="off"
                maxLength={500}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />
              <button type="submit" className="button primary" aria-disabled={waiting}>
                ส่ง
              </button>
            </form>
          </section>
        </div>
      </div>
    </AppShell>
  )
}
