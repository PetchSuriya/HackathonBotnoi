import type { ReactNode } from 'react'
import { describeTarget, describeWork } from '../data/tools'
import type { Tool } from '../data/tools'
import { NavIcon } from './Icons'
import { t } from '../i18n'

interface ToolRouteProps {
  tool: Tool
  onBind: () => void
  onEdit: () => void
  onDelete: () => void
}

function Stop({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  return (
    <div className={`route-stop ${className}`}>
      <p className="route-label muted">{label}</p>
      {children}
    </div>
  )
}

/** Tool หนึ่งตัวเป็นเส้นทาง: Agent ที่ใช้ → Tool → ระบบปลายทาง ชี้ที่แถวแล้วมีจุดวิ่งตามเส้น */
export function ToolRoute({ tool, onBind, onEdit, onDelete }: ToolRouteProps) {
  const used = tool.usedBy.length > 0
  const target = describeTarget(tool)
  return (
    <li className={used ? 'tool-route' : 'tool-route unused'}>
      <Stop className="route-agents" label={t('Agent ที่ใช้')}>
        {used ? (
          <ul>
            {tool.usedBy.map((name) => (
              <li key={name}>
                <NavIcon name="agents" />
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="route-warning">{t('ยังไม่มี Agent ใช้')}</p>
        )}
        <button
          type="button"
          className={used ? 'text-button' : 'button'}
          aria-label={`${used ? t('เปลี่ยน Agent ที่ใช้') : t('ผูก Agent กับ')} ${tool.name}`}
          onClick={onBind}
        >
          {used ? t('เปลี่ยน Agent') : t('+ ผูก Agent')}
        </button>
      </Stop>
      <i className="route-line" />
      <Stop className="route-tool" label={describeWork(tool)}>
        <h2>{tool.name}</h2>
        <p>{tool.description || t('ยังไม่มีคำอธิบายว่าใช้เมื่อไหร่')}</p>
        <p className="route-foot">
          <button type="button" className="text-button" aria-label={t`แก้ไข ${tool.name}`} onClick={onEdit}>
            {t('แก้ไข')}
          </button>
          <button type="button" className="text-button" aria-label={t`ลบ ${tool.name}`} onClick={onDelete}>
            {t('ลบ')}
          </button>
          <span className="muted">{tool.lastCalled ? t`เรียกล่าสุด ${tool.lastCalled}` : t('ยังไม่เคยถูกเรียก')}</span>
        </p>
      </Stop>
      <i className="route-line" />
      <Stop className="route-target" label={target.label}>
        <p className="route-place">
          <NavIcon name={target.icon} />
          {target.place}
        </p>
        {target.detail && <code>{target.detail}</code>}
      </Stop>
    </li>
  )
}
