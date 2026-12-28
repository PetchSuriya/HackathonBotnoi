import { useRef, useState } from 'react'
import { AgentActions } from '../components/AgentActions'
import { AppShell } from '../components/AppShell'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { CreateAgentDialog } from '../components/CreateAgentDialog'
import { Dialog } from '../components/Dialog'
import { INITIAL_AGENTS } from '../data/agents'
import type { Agent } from '../data/agents'

const VIEWS = [
  { id: 'table', label: 'ตาราง' },
  { id: 'cards', label: 'การ์ด' },
]

function Status({ status }: { status: Agent['status'] }) {
  return (
    <span className={`result ${status === 'เผยแพร่แล้ว' ? 'success' : 'draft'}`}>
      <i />
      {status}
    </span>
  )
}

const formatChannels = (agent: Agent) => agent.channels.join(' · ') || 'ยังไม่เลือก'
const formatCalls = (agent: Agent) => agent.callsToday?.toLocaleString() ?? '–'

/** Mockup: การสร้างและลบมีผลเฉพาะในหน้านี้ รีเฟรชแล้วกลับเป็นค่าเดิม */
export function Agents() {
  const [agents, setAgents] = useState(INITIAL_AGENTS)
  const [query, setQuery] = useState('')
  const [view, setView] = useState('table')
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<Agent | null>(null)
  const createButton = useRef<HTMLButtonElement>(null)

  const text = query.trim().toLowerCase()
  const shown = agents.filter((agent) => agent.name.toLowerCase().includes(text))

  const createAgent = (name: string, description: string) => {
    const agent: Agent = {
      id: crypto.randomUUID(),
      name,
      description,
      channels: [],
      status: 'แบบร่าง',
      language: 'ไทย',
      callsToday: null,
      edited: 'วันนี้',
    }
    setAgents([agent, ...agents])
    setQuery('')
    setCreating(false)
  }

  return (
    <AppShell page="Agents">
      {(notify) => {
        const actions = (agent: Agent) => (
          <AgentActions
            name={agent.name}
            onEdit={() => notify('หน้าแก้ไข Agent ยังไม่เปิดใช้งานในตัวอย่างนี้')}
            onDelete={() => setDeleting(agent)}
          />
        )
        return (
          <>
            <p className="row muted">
              Agents <span className="tag">ข้อมูลจำลอง</span>
            </p>
            <div className="row between page-head">
              <h1>ดูแล Agent ทุกตัวในที่เดียว</h1>
              <button ref={createButton} type="button" className="button primary" onClick={() => setCreating(true)}>
                + สร้าง Agent
              </button>
            </div>

            <div className="filters">
              <input
                type="search"
                aria-label="ค้นหา agent"
                placeholder="ค้นหา agent..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <div className="segmented">
                <ChoiceGroup label="รูปแบบการแสดงผล" options={VIEWS} value={view} onChange={setView} />
              </div>
            </div>

            <div className="calls-container">
              {!shown.length && (
                <div className="coming-soon" role="status">
                  {agents.length ? (
                    <>
                      <p>ไม่พบ Agent ที่ชื่อตรงกับ “{query.trim()}”</p>
                      <button type="button" className="text-button" onClick={() => setQuery('')}>
                        ล้างคำค้นหา
                      </button>
                    </>
                  ) : (
                    <>
                      <p>ยังไม่มี Agent</p>
                      <button type="button" className="text-button" onClick={() => setCreating(true)}>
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
                          <Status status={agent.status} />
                        </td>
                        <td className="wide-only">{agent.language}</td>
                        <td className="wide-only">{formatCalls(agent)}</td>
                        <td className="wide-only">{agent.edited}</td>
                        <td>{actions(agent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {shown.length > 0 && view === 'cards' && (
                <ul className="agent-cards">
                  {shown.map((agent) => (
                    <li key={agent.id}>
                      <Status status={agent.status} />
                      <h2>{agent.name}</h2>
                      <p className="muted">{agent.description || 'ยังไม่มีคำอธิบาย'}</p>
                      <dl>
                        <div>
                          <dt>ช่องทาง</dt>
                          <dd>{formatChannels(agent)}</dd>
                        </div>
                        <div>
                          <dt>ภาษา</dt>
                          <dd>{agent.language}</dd>
                        </div>
                        <div>
                          <dt>สายวันนี้</dt>
                          <dd>{formatCalls(agent)}</dd>
                        </div>
                      </dl>
                      <div className="card-foot">
                        <span className="muted">แก้ไข {agent.edited}</span>
                        {actions(agent)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {creating && (
              <CreateAgentDialog
                existingNames={agents.map((agent) => agent.name)}
                onCancel={() => setCreating(false)}
                onCreate={(name, description) => {
                  createAgent(name, description)
                  notify(`สร้างแบบร่าง “${name}” แล้ว ขั้นตั้งค่าถัดไปยังไม่เปิดใช้งานในตัวอย่างนี้`)
                }}
              />
            )}
            {deleting && (
              <Dialog title={`ลบ “${deleting.name}” ไหม?`} onClose={() => setDeleting(null)}>
                <p>
                  {deleting.status === 'เผยแพร่แล้ว' && 'Agent นี้เผยแพร่อยู่ เมื่อลบแล้วจะหยุดรับสายทันที '}
                  การลบย้อนกลับไม่ได้
                </p>
                <div className="dialog-actions">
                  <button type="button" className="button" onClick={() => setDeleting(null)}>
                    ยกเลิก
                  </button>
                  <button
                    type="button"
                    className="button danger"
                    onClick={() => {
                      setAgents(agents.filter((agent) => agent !== deleting))
                      setDeleting(null)
                      notify(`ลบ “${deleting.name}” แล้ว`)
                      // แถวเดิมหายไปแล้ว จึงย้ายโฟกัสมาที่ปุ่มสร้างแทน
                      requestAnimationFrame(() => createButton.current?.focus())
                    }}
                  >
                    ลบ Agent
                  </button>
                </div>
              </Dialog>
            )}
          </>
        )
      }}
    </AppShell>
  )
}
