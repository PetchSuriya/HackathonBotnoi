import type { ReactNode } from 'react'
import { REQUIRED_FIELDS, getAgentLook, getAgentNumbers, getAgentTone, getAgentUrl, getValues } from '../data/agents'
import type { Agent } from '../data/agents'
import { AGENTS, ALL, summarize } from '../data/dashboard'
import { NavIcon } from './Icons'
import { RobotFigure } from './MiniRobot'
import { useLookAtPointer } from './motion'
import { t } from '../i18n'

export function AgentStatus({ status }: { status: Agent['status'] }) {
  return (
    <span className={`result ${status === t('เผยแพร่แล้ว') ? 'success' : 'draft'}`}>
      <i />
      {status}
    </span>
  )
}

function Results({ agent, numbers }: { agent: Agent; numbers: string[] }) {
  const week = summarize({ agent: agent.name, source: ALL }, 7)
  return (
    <dl className="agent-results">
      <div>
        <dt>{t('สายวันนี้')}</dt>
        <dd>{agent.callsToday?.toLocaleString() ?? '–'}</dd>
      </div>
      <div>
        <dt>{t('สำเร็จใน 7 วัน')}</dt>
        <dd>{week.total ? `${Math.round((week.success / week.total) * 100)}%` : '–'}</dd>
      </div>
      <div>
        <dt>{t('เบอร์ที่รับสาย')}</dt>
        <dd className="agent-number">
          {numbers[0] ?? t('ยังไม่ผูกเบอร์')}
          {numbers.length > 1 && ` +${numbers.length - 1}`}
        </dd>
      </div>
    </dl>
  )
}

/** แบบร่างยังไม่มีผลงาน จึงบอกสิ่งที่ต้องทำก่อนเผยแพร่แทน */
function Checklist({ agent }: { agent: Agent }) {
  const missing = REQUIRED_FIELDS.filter((field) => !agent[field.id]).length
  return (
    <div className="agent-checklist">
      <p>{missing ? t`เหลืออีก ${missing} อย่างก่อนเผยแพร่` : t('ข้อมูลครบแล้ว พร้อมเผยแพร่')}</p>
      <ul>
        {REQUIRED_FIELDS.map((field) => (
          <li key={field.id} className={agent[field.id] ? 'done' : undefined}>
            {agent[field.id] ? <NavIcon name="check" /> : <i />}
            {field.label}
            <span className="visually-hidden">{agent[field.id] ? t('ครบแล้ว') : t('ยังไม่ได้ใส่')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface AgentProfileProps {
  agent: Agent
  /** เมนู ··· ของการ์ด */
  menu: ReactNode
}

/** การ์ดโปรไฟล์ของ Agent หนึ่งตัว หุ่นยนต์มองตามเมาส์ และโบกมือเมื่อชี้ที่การ์ด */
export function AgentProfile({ agent, menu }: AgentProfileProps) {
  const robot = useLookAtPointer<HTMLDivElement>()
  const published = agent.status === t('เผยแพร่แล้ว')
  const { tools, sets } = getValues(agent)

  return (
    <li className={`agent-profile ${published ? getAgentTone(agent.id) : 'asleep'}`}>
      <div className="agent-stage">
        <AgentStatus status={agent.status} />
        <div ref={robot} className="agent-robot">
          <RobotFigure look={getAgentLook(agent)} />
        </div>
      </div>
      <div className="agent-info">
        <div className="agent-name">
          <h2>{agent.name}</h2>
          {menu}
        </div>
        <p className="muted">{agent.description || t('ยังไม่มีคำอธิบาย')}</p>
        {published ? (
          <>
            <blockquote>{agent.greeting}</blockquote>
            <Results agent={agent} numbers={getAgentNumbers(agent.name)} />
          </>
        ) : (
          <Checklist agent={agent} />
        )}
        <p className="agent-facts muted">
          <span>
            <NavIcon name="globe" />
            {agent.language}
          </span>
          <span>
            <NavIcon name="tools" />
            {t`${tools.length} Tool`}
          </span>
          <span>
            <NavIcon name="knowledge" />
            {t`${sets.length} ชุดความรู้`}
          </span>
        </p>
        <div className="agent-foot">
          <a className={published ? 'button' : 'button primary'} aria-label={`${published ? t('แก้ไข') : t('ตั้งค่าต่อ')} ${agent.name}`} href={getAgentUrl(agent.id)}>
            {published ? t('แก้ไข') : t('ตั้งค่าต่อ')}
          </a>
          {published && AGENTS.includes(agent.name) && (
            <a className="crumb" aria-label={t`ฟังสายของ ${agent.name}`} href={`/analysis.html?days=7&agent=${encodeURIComponent(agent.name)}`}>
              {t('ฟังสาย →')}
            </a>
          )}
          <span className="muted">{t`แก้ไข ${agent.edited}|edited`}</span>
        </div>
      </div>
    </li>
  )
}
