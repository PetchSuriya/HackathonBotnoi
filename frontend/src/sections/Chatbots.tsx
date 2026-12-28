import { useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { BuildChatDialog } from '../components/BuildChatDialog'
import { CreateAgentDialog } from '../components/CreateAgentDialog'
import { CHAT_AGENTS } from '../data/chatChannels'
import { INITIAL_CHAT_AGENTS } from '../data/chatbots'

/** Mockup: agent ที่สร้างอยู่แค่ในหน้านี้ รีเฟรชแล้วกลับเป็นค่าเดิม */
export function Chatbots() {
  const [agents, setAgents] = useState(INITIAL_CHAT_AGENTS)
  const [idea, setIdea] = useState('')
  const [error, setError] = useState('')
  const [creating, setCreating] = useState<'chat' | 'manual' | null>(null)
  const ideaInput = useRef<HTMLInputElement>(null)
  const names = agents.map((agent) => agent.name)

  const createAgent = (name: string, description: string) => {
    setAgents([{ id: crypto.randomUUID(), name, description, channels: [], status: 'แบบร่าง' }, ...agents])
    setCreating(null)
  }

  return (
    <AppShell mode="chat" page="Chatbots">
      {(notify) => (
        <>
          <p className="row muted">
            Chatbots <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <div className="row between page-head">
            <h1>Agents แชท</h1>
            <button type="button" className="button" onClick={() => setCreating('manual')}>
              + สร้างเอง
            </button>
          </div>

          <section className="build-box" aria-labelledby="build-heading">
            <h2 id="build-heading">สร้าง agent แชทด้วยการคุย</h2>
            <p id="build-hint" className="muted">
              เล่าว่าธุรกิจของคุณคืออะไร และอยากให้ agent ช่วยอะไร
            </p>
            <form
              className="build-form"
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                if (idea.trim()) return setCreating('chat')
                setError('เล่าสั้น ๆ ก่อนว่าอยากให้ agent ช่วยเรื่องอะไร')
                ideaInput.current?.focus()
              }}
            >
              <input
                ref={ideaInput}
                type="text"
                aria-labelledby="build-heading"
                aria-describedby="build-hint build-error"
                aria-invalid={Boolean(error)}
                placeholder="เช่น “ร้านกาแฟ อยากให้ตอบเรื่องเมนูและรับจองโต๊ะทาง LINE”"
                maxLength={300}
                value={idea}
                onChange={(event) => {
                  setIdea(event.target.value)
                  setError('')
                }}
              />
              <button type="submit" className="button primary">
                เริ่มคุย →
              </button>
            </form>
            <p id="build-error" className="field-error" role="alert">
              {error}
            </p>
          </section>

          <section aria-labelledby="chat-agents-heading">
            <h2 id="chat-agents-heading" className="bot-heading">
              Agents ของคุณ
            </h2>
            <ul className="agent-cards bot-cards">
              {agents.map((agent) => (
                <li key={agent.id}>
                  <h3>{agent.name}</h3>
                  <p className="muted">{[...agent.channels, agent.status].join(' · ')}</p>
                  <p>{agent.description || 'ยังไม่มีคำอธิบาย'}</p>
                  <div className="bot-actions">
                    <button
                      type="button"
                      className="button primary"
                      aria-label={`แก้ไข ${agent.name}`}
                      onClick={() => notify('หน้าแก้ไข agent ยังไม่เปิดใช้งานในตัวอย่างนี้')}
                    >
                      แก้ไข
                    </button>
                    {CHAT_AGENTS.includes(agent.name) ? (
                      <a className="button" aria-label={`ทดสอบ ${agent.name}`} href={`/chat-test.html?agent=${encodeURIComponent(agent.name)}`}>
                        ทดสอบ
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="button"
                        aria-label={`ทดสอบ ${agent.name}`}
                        onClick={() => notify('แบบร่างที่เพิ่งสร้างยังทดสอบไม่ได้ในตัวอย่างนี้')}
                      >
                        ทดสอบ
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {creating === 'chat' && (
            <BuildChatDialog
              idea={idea.trim()}
              existingNames={names}
              onCancel={() => setCreating(null)}
              onCreate={(name) => {
                createAgent(name, idea.trim())
                setIdea('')
                notify(`สร้างแบบร่าง “${name}” แล้ว`)
              }}
            />
          )}
          {creating === 'manual' && (
            <CreateAgentDialog
              manual
              existingNames={names}
              onCancel={() => setCreating(null)}
              onCreate={(name, description) => {
                createAgent(name, description)
                notify(`สร้างแบบร่าง “${name}” แล้ว`)
              }}
            />
          )}
        </>
      )}
    </AppShell>
  )
}
