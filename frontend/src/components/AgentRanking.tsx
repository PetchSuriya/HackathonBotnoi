import { ALL } from '../data/dashboard'
import { useSeen } from './motion'

interface AgentRankingProps {
  /** สาย หรือ แชท */
  unit: string
  agents: { name: string; total: number; rate: number }[]
  selected: string
  onSelect: (agent: string) => void
}

/** เทียบอัตราสำเร็จของแต่ละ Agent กดชื่อเพื่อกรองทั้งหน้า กดซ้ำเพื่อกลับไปดูทั้งหมด */
export function AgentRanking({ unit, agents, selected, onSelect }: AgentRankingProps) {
  const { ref, seen } = useSeen<HTMLElement>(0.25)
  return (
    <section ref={ref} className={seen ? 'dash-card agent-ranking seen' : 'dash-card agent-ranking'}>
      <h2>Agent ไหนทำได้ดี</h2>
      <p className="muted">อัตราสำเร็จ กดเพื่อดูเฉพาะ Agent นั้น</p>
      <ul>
        {agents.map((agent) => (
          <li key={agent.name}>
            <button
              type="button"
              aria-pressed={agent.name === selected}
              onClick={() => onSelect(agent.name === selected ? ALL : agent.name)}
            >
              <span className="agent-line">
                <span>{agent.name}</span>
                <strong>{agent.rate}%</strong>
              </span>
              <span className="agent-bar" aria-hidden="true">
                <i style={{ width: `${agent.rate}%` }} />
              </span>
              <span className="muted">{agent.total.toLocaleString()} {unit}</span>
            </button>
          </li>
        ))}
      </ul>
      {selected !== ALL && (
        <button type="button" className="text-button" onClick={() => onSelect(ALL)}>
          ดูทุก Agent
        </button>
      )}
    </section>
  )
}
