import { useRef, useState } from 'react'
import { AgentActions } from '../components/AgentActions'
import { AgentProfile, AgentStatus } from '../components/AgentProfile'
import { AppShell } from '../components/AppShell'
import { BuildChatDialog } from '../components/BuildChatDialog'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { CreateAgentDialog } from '../components/CreateAgentDialog'
import { DeleteDialog } from '../components/DeleteDialog'
import { Dialog } from '../components/Dialog'
import { NavIcon } from '../components/Icons'
import type { NavIconName } from '../components/Icons'
import { START_OPTIONS, createAgent, deleteAgent, getAgentNumbers, getAgentUrl, getAgentUses, loadAgents, saveAgents } from '../data/agents'
import type { Agent } from '../data/agents'
import { getAllAgentNames } from '../data/chatbots'
import { ALL } from '../data/dashboard'
import { useReloadOnReturn } from '../data/storage'

const VIEWS = [
  { id: 'cards', label: 'การ์ด' },
  { id: 'table', label: 'ตาราง' },
]
const TABS = [
  { label: ALL, color: 'total' },
  { label: 'เผยแพร่แล้ว', color: 'success' },
  { label: 'แบบร่าง', color: 'draft' },
]
const START_ICONS: Record<string, NavIconName> = { chat: 'channels', template: 'dashboard', manual: 'settings' }

const formatChannels = (agent: Agent) => (getAgentNumbers(agent.name).length ? 'เบอร์' : 'ยังไม่เลือก')
const formatCalls = (agent: Agent) => agent.callsToday?.toLocaleString() ?? '–'

/** Mockup: Agent ที่สร้าง แก้ หรือลบจะจำไว้จนกว่าจะปิดแท็บ */
export function Agents() {
  const [agents, setAgents] = useState(loadAgents)
  const [query, setQuery] = useState('')
  const [view, setView] = useState('cards')
  const [status, setStatus] = useState(ALL)
  /** วิธีเริ่มสร้างที่เลือกไว้ ว่างคือยังไม่เปิดหน้าต่างสร้าง */
  const [creating, setCreating] = useState('')
  const [chatting, setChatting] = useState(false)
  const [deleting, setDeleting] = useState<Agent | null>(null)
  const createButton = useRef<HTMLButtonElement>(null)

  useReloadOnReturn()

  const uses = deleting ? getAgentUses(deleting.name) : []
  const text = query.trim().toLowerCase()
  const found = agents.filter((agent) => `${agent.name} ${agent.description}`.toLowerCase().includes(text))
  const shown = found.filter((agent) => status === ALL || agent.status === status)
  const ready = agents.filter((agent) => agent.status === 'เผยแพร่แล้ว')
  const callsToday = ready.reduce((total, agent) => total + (agent.callsToday ?? 0), 0)
  const openCreate = () => setCreating(START_OPTIONS[0].id)

  return (
    <AppShell page="Agents" width="wide">
      {(notify) => {
        return (
          <>
            <p className="row muted">
              Agents <span className="tag">ข้อมูลจำลอง</span>
            </p>
            <div className="row between page-head">
              <div>
                <h1>ทีม Agent ของคุณ</h1>
                <p className="muted">
                  {ready.length
                    ? `${ready.length} ตัวพร้อมทำงาน · วันนี้คุยไปแล้ว ${callsToday.toLocaleString()} สาย`
                    : 'ยังไม่มีตัวไหนพร้อมทำงาน'}
                </p>
              </div>
              <button ref={createButton} type="button" className="button primary" onClick={openCreate}>
                + สร้าง Agent
              </button>
            </div>

            <div className="agent-bar-top">
              <div className="result-tabs" role="group" aria-label="กรองตามสถานะ">
                {TABS.map((tab) => (
                  <button key={tab.label} type="button" className={tab.color} aria-pressed={tab.label === status} onClick={() => setStatus(tab.label)}>
                    {tab.label}
                    <span>{found.filter((agent) => tab.label === ALL || agent.status === tab.label).length}</span>
                  </button>
                ))}
              </div>
              <div className="search-field">
                <NavIcon name="search" />
                <input
                  type="search"
                  aria-label="ค้นหา agent"
                  placeholder="ค้นหาชื่อหรือหน้าที่"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <div className="segmented">
                <ChoiceGroup label="รูปแบบการแสดงผล" options={VIEWS} value={view} onChange={setView} />
              </div>
            </div>

            <div className="calls-container">
              {!shown.length && (
                <div className="coming-soon" role="status">
                  {agents.length ? (
                    <>
                      <p>ไม่พบ Agent ที่ตรงกับที่เลือก</p>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => {
                          setQuery('')
                          setStatus(ALL)
                        }}
                      >
                        ดู Agent ทั้งหมด
                      </button>
                    </>
                  ) : (
                    <>
                      <p>ยังไม่มี Agent</p>
                      <button type="button" className="text-button" onClick={openCreate}>
                        สร้าง Agent ตัวแรก
                      </button>
                    </>
                  )}
                </div>
              )}

              {shown.length > 0 && view === 'table' && (
                <table className="data-table agent-table">
                  <caption className="visually-hidden">รายการ Agent</caption>
                  <thead>
                    <tr>
                      <th scope="col">ชื่อ</th>
                      <th scope="col" className="wide-only">ช่องทาง</th>
                      <th scope="col">สถานะ</th>
                      <th scope="col" className="wide-only">ภาษา</th>
                      <th scope="col" className="wide-only">สายวันนี้</th>
                      <th scope="col" className="wide-only">แก้ไขล่าสุด</th>
                      <th scope="col">
                        <span className="visually-hidden">การจัดการ</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((agent) => (
                      <tr key={agent.id}>
                        <th scope="row">{agent.name}</th>
                        <td className="wide-only">{formatChannels(agent)}</td>
                        <td>
                          <AgentStatus status={agent.status} />
                        </td>
                        <td className="wide-only">{agent.language}</td>
                        <td className="wide-only">{formatCalls(agent)}</td>
                        <td className="wide-only">{agent.edited}</td>
                        <td>
                          <AgentActions name={agent.name} editHref={getAgentUrl(agent.id)} onDelete={() => setDeleting(agent)} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {shown.length > 0 && view === 'cards' && (
                <ul className="agent-team">
                  {shown.map((agent) => (
                    <AgentProfile key={agent.id} agent={agent} menu={<AgentActions name={agent.name} onDelete={() => setDeleting(agent)} />} />
                  ))}
                </ul>
              )}

              <section className="agent-starts" aria-labelledby="starts-heading">
                <h2 id="starts-heading">เพิ่ม Agent ตัวใหม่</h2>
                <ul>
                  {START_OPTIONS.map((option) => (
                    <li key={option.id}>
                      <button type="button" onClick={() => setCreating(option.id)}>
                        <NavIcon name={START_ICONS[option.id]} />
                        <span>
                          <strong>{option.title}</strong>
                          <span className="muted">{option.detail}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {creating && (
              <CreateAgentDialog
                initialStart={creating}
                existingNames={getAllAgentNames()}
                onCancel={() => setCreating('')}
                onChat={() => {
                  setCreating('')
                  setChatting(true)
                }}
                onCreate={(name, description, start, text) => {
                  const agent = createAgent(name, description, text)
                  saveAgents([agent, ...agents])
                  window.location.assign(`${getAgentUrl(agent.id)}&created=${start}`)
                }}
              />
            )}
            {chatting && (
              <BuildChatDialog
                existingNames={getAllAgentNames()}
                onCancel={() => {
                  setChatting(false)
                  // ปุ่มที่เปิดบทสนทนาหายไปพร้อมป๊อปอัปแรกแล้ว
                  requestAnimationFrame(() => createButton.current?.focus())
                }}
                onCreate={(name, { description, greeting, prompt, voice, language }) => {
                  const agent = createAgent(name, description, { greeting, prompt, voice, language })
                  saveAgents([agent, ...agents])
                  window.location.assign(`${getAgentUrl(agent.id)}&created=chat`)
                }}
              />
            )}
            {deleting && uses.length > 0 && (
              <Dialog title={`ยังลบ “${deleting.name}” ไม่ได้`} onClose={() => setDeleting(null)}>
                <p>Agent นี้ยังถูกใช้งานอยู่ เปลี่ยนไปใช้ Agent อื่นก่อน แล้วค่อยลบ</p>
                <ul className="agent-uses">
                  {uses.map((use) => (
                    <li key={use.label}>
                      <a className="crumb" href={use.href}>
                        {use.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="dialog-actions">
                  <button type="button" className="button" onClick={() => setDeleting(null)}>
                    ปิด
                  </button>
                </div>
              </Dialog>
            )}
            {deleting && !uses.length && (
              <DeleteDialog
                name={deleting.name}
                confirmLabel="ลบ Agent"
                onCancel={() => setDeleting(null)}
                onConfirm={() => {
                  deleteAgent(deleting)
                  setAgents(loadAgents())
                  setDeleting(null)
                  notify(`ลบ “${deleting.name}” แล้ว`)
                  // แถวเดิมหายไปแล้ว จึงย้ายโฟกัสมาที่ปุ่มสร้างแทน
                  requestAnimationFrame(() => createButton.current?.focus())
                }}
              >
                {deleting.status === 'เผยแพร่แล้ว' && 'Agent นี้เผยแพร่อยู่ เมื่อลบแล้วจะเลือกใช้รับสายหรือโทรออกไม่ได้อีก'}
              </DeleteDialog>
            )}
          </>
        )
      }}
    </AppShell>
  )
}
