import { useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { BindAgentsDialog } from '../components/BindAgentsDialog'
import { DeleteDialog } from '../components/DeleteDialog'
import { NavIcon } from '../components/Icons'
import type { NavIconName } from '../components/Icons'
import { getLinkedMode } from '../components/linkedMode'
import { ToolForm } from '../components/ToolForm'
import { ToolRoute } from '../components/ToolRoute'
import { loadAgents } from '../data/agents'
import { loadChatAgents } from '../data/chatbots'
import { EMPTY_TOOL, TOOL_EXAMPLES, TOOL_TABS, TOOL_TYPES, loadTools, saveTools, tabOf } from '../data/tools'
import { useReloadOnReturn } from '../data/storage'
import type { Tool, ToolKind, ToolTab, ToolValues } from '../data/tools'
import { t } from '../i18n'

const KIND_ICONS: Record<ToolKind, NavIconName> = { http: 'code', relay: 'globe', handoff: 'agents', mcp: 'cloud' }
/** ทางลัดเพิ่ม Tool ตามประเภท */
const STARTS = [...TOOL_TYPES, { id: 'mcp' as const, label: t('เชื่อม MCP'), detail: TOOL_TABS[1].detail }]

/** Mockup: Tool ที่แก้จะจำไว้จนกว่าจะปิดแท็บ ผูกกับ Agent ได้ที่นี่หรือที่หน้าแก้ไข Agent */
export function Tools() {
  const [tools, setTools] = useState(loadTools)
  const [tab, setTab] = useState<ToolTab>('api')
  /** ค่าเริ่มต้นของฟอร์ม ถ้าเป็น Tool ที่มี id คือกำลังแก้ไข */
  const [form, setForm] = useState<ToolValues | Tool | null>(null)
  const [deleting, setDeleting] = useState<Tool | null>(null)
  const [binding, setBinding] = useState<Tool | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)

  useReloadOnReturn()

  const updateTools = (next: Tool[]) => {
    setTools(next)
    saveTools(next)
  }

  const shown = tools.filter((tool) => tabOf(tool.kind) === tab)
  const editingId = form && 'id' in form ? form.id : null
  const unused = tools.filter((tool) => !tool.usedBy.length).length
  const getNewLabel = (kind: ToolKind) => (kind === 'mcp' ? t('เพิ่ม MCP Tool') : t('เพิ่ม Tool'))

  const openNew = (kind: ToolKind = tab === 'api' ? 'http' : 'mcp') => setForm({ ...EMPTY_TOOL, kind })

  // ปุ่มที่กดอาจหายไปหลังบันทึกหรือลบ จึงย้ายโฟกัสมาที่ปุ่มเพิ่ม
  const focusAddButton = () => requestAnimationFrame(() => addButton.current?.focus())

  const saveTool = (values: ToolValues) => {
    if (editingId) {
      updateTools(tools.map((tool) => (tool.id === editingId ? { ...tool, ...values } : tool)))
    } else {
      updateTools([...tools, { ...values, id: crypto.randomUUID(), usedBy: [], lastCalled: '' }])
      focusAddButton()
    }
    // เพิ่มจากทางลัดอาจเป็นอีกประเภท จึงพาไปแท็บที่เห็น Tool นั้น
    setTab(tabOf(values.kind))
    setForm(null)
  }

  return (
    <AppShell page="Tools" mode={getLinkedMode()} width="wide">
      {(notify) => (
        <>
          <p className="row muted">
            Tools <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="row between page-head">
            <div>
              <h1>{t('กล่องเครื่องมือของ Agent')}</h1>
              <p className="muted">
                {t`${tools.length} Tool ให้ Agent ดึงหรือส่งข้อมูลกับระบบของคุณ${unused > 0 && t` · ${unused} ตัวยังไม่มี Agent ใช้`}`}
              </p>
            </div>
            <button ref={addButton} type="button" className="button primary" onClick={() => openNew()}>
              {t('+ เพิ่ม Tool')}
            </button>
          </div>

          <div className="result-tabs" role="group" aria-label={t('ประเภท Tool')}>
            {TOOL_TABS.map((item) => (
              <button key={item.id} type="button" className="total" aria-pressed={item.id === tab} onClick={() => setTab(item.id)}>
                {item.label}
                <span>{tools.filter((tool) => tabOf(tool.kind) === item.id).length}</span>
              </button>
            ))}
          </div>
          <p className="tool-hint muted">{TOOL_TABS.find((item) => item.id === tab)?.detail}</p>

          <div className="calls-container">
            {shown.length > 0 ? (
              <ul className="tool-routes">
                {shown.map((tool) => (
                  <ToolRoute key={tool.id} tool={tool} onBind={() => setBinding(tool)} onEdit={() => setForm(tool)} onDelete={() => setDeleting(tool)} />
                ))}
              </ul>
            ) : (
              <div className="tool-empty">
                <span className="empty-icon">
                  <NavIcon name="tools" />
                </span>
                <h2>{tab === 'api' ? t('เพิ่ม Tool แรกของคุณ') : t('เชื่อมเซิร์ฟเวอร์ MCP แรกของคุณ')}</h2>
                <button type="button" className="button primary" onClick={() => openNew()}>
                  + {getNewLabel(tab === 'api' ? 'http' : 'mcp')}
                </button>
                {tab === 'api' && (
                  <div className="row center">
                    <span className="muted">{t('หรือเริ่มจากตัวอย่างสำเร็จรูป')}</span>
                    {TOOL_EXAMPLES.map((example) => (
                      <button key={example.name} type="button" className="button" onClick={() => setForm(example)}>
                        {example.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <section className="agent-starts" aria-labelledby="types-heading">
              <h2 id="types-heading">{t('อยากให้ Agent ทำอะไรได้อีก')}</h2>
              <ul>
                {STARTS.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => openNew(item.id)}>
                      <NavIcon name={KIND_ICONS[item.id]} />
                      <span>
                        <strong>{item.label}</strong>
                        <span className="muted">{item.detail}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {binding && (
            <BindAgentsDialog
              target={binding.name}
              hint={t('Agent ที่เลือกจะเรียกใช้ Tool นี้ได้ระหว่างคุย')}
              names={[...new Set([...[...loadAgents(), ...loadChatAgents()].map((agent) => agent.name), ...binding.usedBy])]}
              initial={binding.usedBy}
              onCancel={() => setBinding(null)}
              onSave={(usedBy) => {
                updateTools(tools.map((tool) => (tool.id === binding.id ? { ...tool, usedBy } : tool)))
                setBinding(null)
                notify(usedBy.length ? t`ผูก “${binding.name}” กับ ${usedBy.length} Agent แล้ว` : t`ไม่มี Agent ใช้ “${binding.name}” แล้ว`)
              }}
            />
          )}
          {form && (
            <ToolForm
              title={editingId ? t('แก้ไข Tool') : getNewLabel(form.kind)}
              isNew={!editingId}
              initial={form}
              existingNames={tools.filter((tool) => tool.id !== editingId).map((tool) => tool.name)}
              onClose={() => setForm(null)}
              onSave={(values) => {
                saveTool(values)
                notify(t`${editingId ? t('บันทึก') : t('เพิ่ม')} “${values.name}” แล้ว`)
              }}
            />
          )}
          {deleting && (
            <DeleteDialog
              name={deleting.name}
              confirmLabel={t('ลบ Tool')}
              onCancel={() => setDeleting(null)}
              onConfirm={() => {
                updateTools(tools.filter((tool) => tool !== deleting))
                setDeleting(null)
                notify(t`ลบ “${deleting.name}” แล้ว`)
                focusAddButton()
              }}
            >
              {deleting.usedBy.length > 0 && t`${deleting.usedBy.join(t(' และ '))} ใช้ Tool นี้อยู่ เมื่อลบแล้วจะเรียกใช้ไม่ได้อีก`}
            </DeleteDialog>
          )}
        </>
      )}
    </AppShell>
  )
}
