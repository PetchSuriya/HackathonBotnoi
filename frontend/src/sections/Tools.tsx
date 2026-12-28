import { useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { DeleteDialog } from '../components/DeleteDialog'
import { NavIcon } from '../components/Icons'
import type { Mode } from '../components/Sidebar'
import { ToolForm } from '../components/ToolForm'
import { EMPTY_TOOL, TOOL_EXAMPLES, TOOL_TABS, describeTool, loadTools, saveTools, tabOf } from '../data/tools'
import { useReloadOnReturn } from '../data/storage'
import type { Tool, ToolTab, ToolValues } from '../data/tools'

/** Mockup: Tool ที่แก้จะจำไว้จนกว่าจะปิดแท็บ ผูกกับ Agent ได้ที่หน้าแก้ไข Agent */
export function Tools({ mode = 'voice' }: { mode?: Mode }) {
  const [tools, setTools] = useState(loadTools)
  const [tab, setTab] = useState<ToolTab>('api')
  /** ค่าเริ่มต้นของฟอร์ม ถ้าเป็น Tool ที่มี id คือกำลังแก้ไข */
  const [form, setForm] = useState<ToolValues | Tool | null>(null)
  const [deleting, setDeleting] = useState<Tool | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)

  useReloadOnReturn()

  const updateTools = (next: Tool[]) => {
    setTools(next)
    saveTools(next)
  }

  const shown = tools.filter((tool) => tabOf(tool.kind) === tab)
  const editingId = form && 'id' in form ? form.id : null
  const newToolLabel = tab === 'api' ? 'เพิ่ม Tool' : 'เพิ่ม MCP Tool'

  const openNew = () => setForm({ ...EMPTY_TOOL, kind: tab === 'api' ? 'http' : 'mcp' })

  // ปุ่มที่กดอาจหายไปหลังบันทึกหรือลบ จึงย้ายโฟกัสมาที่ปุ่มเพิ่ม
  const focusAddButton = () => requestAnimationFrame(() => addButton.current?.focus())

  const saveTool = (values: ToolValues) => {
    if (editingId) {
      updateTools(tools.map((tool) => (tool.id === editingId ? { ...tool, ...values } : tool)))
    } else {
      updateTools([...tools, { ...values, id: crypto.randomUUID(), usedBy: [], lastCalled: '' }])
      focusAddButton()
    }
    setForm(null)
  }

  return (
    <AppShell mode={mode} page="Tools">
      {(notify) => (
        <>
          <p className="row muted">
            Tools <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <div className="row between page-head">
            <h1>ให้ Agent เรียกระบบภายนอกได้ ระหว่างหรือหลังสนทนา</h1>
            <button ref={addButton} type="button" className="button primary" onClick={openNew}>
              + เพิ่ม Tool
            </button>
          </div>

          {mode === 'chat' && (
            <p className="muted shared-note">Tools ใช้ร่วมกันทั้งฝั่ง Voice และ Chat แก้ที่นี่แล้วมีผลกับทุก Agent ที่ใช้อยู่</p>
          )}

          <ChoiceGroup label="ประเภท Tool" options={TOOL_TABS} value={tab} onChange={(id) => setTab(id as ToolTab)} />

          <div className="tool-help">
            {TOOL_TABS.map((item) => (
              <div key={item.id}>
                <h2>{item.title}</h2>
                <p className="muted">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="calls-container">
            {shown.length > 0 ? (
              <table className="data-table tool-table">
                <caption className="visually-hidden">{TOOL_TABS.find((item) => item.id === tab)?.label}</caption>
                <thead>
                  <tr>
                    <th scope="col">ชื่อ</th>
                    <th scope="col">{tab === 'api' ? 'ทำอะไร' : 'เซิร์ฟเวอร์'}</th>
                    <th scope="col" className="wide-only">ใช้โดย</th>
                    <th scope="col" className="wide-only">เรียกล่าสุด</th>
                    <th scope="col">
                      <span className="visually-hidden">การจัดการ</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((tool) => (
                    <tr key={tool.id}>
                      <th scope="row">{tool.name}</th>
                      <td>
                        <strong>{describeTool(tool).prefix}</strong> {describeTool(tool).text}
                      </td>
                      <td className="wide-only">{tool.usedBy.join(', ') || '–'}</td>
                      <td className="wide-only">{tool.lastCalled || '–'}</td>
                      <td>
                        <div className="tool-actions">
                          <button type="button" className="text-button" aria-label={`แก้ไข ${tool.name}`} onClick={() => setForm(tool)}>
                            แก้ไข
                          </button>
                          <button type="button" className="text-button" aria-label={`ลบ ${tool.name}`} onClick={() => setDeleting(tool)}>
                            ลบ
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="tool-empty">
                <span className="empty-icon">
                  <NavIcon name="tools" />
                </span>
                <h2>{tab === 'api' ? 'เพิ่ม Tool แรกของคุณ' : 'เชื่อมเซิร์ฟเวอร์ MCP แรกของคุณ'}</h2>
                <button type="button" className="button primary" onClick={openNew}>
                  + {newToolLabel}
                </button>
                {tab === 'api' && (
                  <div className="row center">
                    <span className="muted">หรือเริ่มจากตัวอย่างสำเร็จรูป</span>
                    {TOOL_EXAMPLES.map((example) => (
                      <button key={example.name} type="button" className="button" onClick={() => setForm(example)}>
                        {example.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {form && (
            <ToolForm
              mode={mode}
              title={editingId ? 'แก้ไข Tool' : newToolLabel}
              isNew={!editingId}
              initial={form}
              existingNames={tools.filter((tool) => tool.id !== editingId).map((tool) => tool.name)}
              onClose={() => setForm(null)}
              onSave={(values) => {
                saveTool(values)
                notify(`${editingId ? 'บันทึก' : 'เพิ่ม'} “${values.name}” แล้ว`)
              }}
            />
          )}
          {deleting && (
            <DeleteDialog
              name={deleting.name}
              confirmLabel="ลบ Tool"
              onCancel={() => setDeleting(null)}
              onConfirm={() => {
                updateTools(tools.filter((tool) => tool !== deleting))
                setDeleting(null)
                notify(`ลบ “${deleting.name}” แล้ว`)
                focusAddButton()
              }}
            >
              {deleting.usedBy.length > 0 && `${deleting.usedBy.join(' และ ')} ใช้ Tool นี้อยู่ เมื่อลบแล้วจะเรียกใช้ไม่ได้อีก`}
            </DeleteDialog>
          )}
        </>
      )}
    </AppShell>
  )
}
