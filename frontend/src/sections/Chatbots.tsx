import { useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { BuildChatDialog } from '../components/BuildChatDialog'
import { CreateAgentDialog } from '../components/CreateAgentDialog'
import { createAgent, getAgentUrl } from '../data/agents'
import { getAllAgentNames, loadChatAgents, saveChatAgents } from '../data/chatbots'
import type { ChatAgent } from '../data/chatbots'
import { useReloadOnReturn } from '../data/storage'

/** Mockup: agent ที่สร้างหรือแก้จะจำไว้จนกว่าจะปิดแท็บ */
export function Chatbots() {
  const [agents] = useState(loadChatAgents)
  const [idea, setIdea] = useState('')
  const [error, setError] = useState('')
  const [creating, setCreating] = useState<'chat' | 'manual' | null>(null)
  const ideaInput = useRef<HTMLInputElement>(null)

  useReloadOnReturn()

  const openNewAgent = (agent: ChatAgent, start: string) => {
    saveChatAgents([agent, ...agents])
    window.location.assign(`${getAgentUrl(agent.id, 'chat')}&created=${start}`)
  }

  return (
    <AppShell mode="chat" page="Chatbots">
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
                  <a className="button primary" aria-label={`แก้ไข ${agent.name}`} href={getAgentUrl(agent.id, 'chat')}>
                    แก้ไข
                  </a>
                  <a className="button" aria-label={`ทดสอบ ${agent.name}`} href={`/chat-test.html?agent=${encodeURIComponent(agent.id)}`}>
                    ทดสอบ
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {creating === 'chat' && (
          <BuildChatDialog
            mode="chat"
            idea={idea.trim()}
            existingNames={getAllAgentNames()}
            onCancel={() => setCreating(null)}
            onCreate={(name, { description, greeting, prompt, language, channels }) =>
              openNewAgent({ ...createAgent(name, description, { greeting, prompt, language }), channels }, 'chat')
            }
          />
        )}
        {creating === 'manual' && (
          <CreateAgentDialog
            manual
            existingNames={getAllAgentNames()}
            onCancel={() => setCreating(null)}
            onCreate={(name, description, _start, text) => openNewAgent({ ...createAgent(name, description, text), channels: [] }, 'manual')}
          />
        )}
      </>
    </AppShell>
  )
}
