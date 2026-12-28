import { useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { DeleteDialog } from '../components/DeleteDialog'
import { NavIcon } from '../components/Icons'
import { ToolDialog } from '../components/ToolDialog'
import { INITIAL_TOOLS, TOOL_EXAMPLES, TOOL_KINDS } from '../data/tools'
import type { Tool, ToolKind, ToolValues } from '../data/tools'

const EMPTY: ToolValues = { name: '', method: 'GET', target: '' }

/** Mockup: การเพิ่ม แก้ไข และลบมีผลเฉพาะในหน้านี้ รีเฟรชแล้วกลับเป็นค่าเดิม */
export function Tools() {
  const [tools, setTools] = useState(INITIAL_TOOLS)
  const [kind, setKind] = useState<ToolKind>('api')
  /** ค่าเริ่มต้นของฟอร์ม ถ้าเป็น Tool ที่มี id คือกำลังแก้ไข */
  const [form, setForm] = useState<ToolValues | Tool | null>(null)
  const [deleting, setDeleting] = useState<Tool | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)

  const shown = tools.filter((tool) => tool.kind === kind)
  const editingId = form && 'id' in form ? form.id : null
  const newToolLabel = kind === 'api' ? 'เพิ่ม Tool' : 'เพิ่ม MCP Tool'

  // ปุ่มที่กดอาจหายไปหลังบันทึกหรือลบ จึงย้ายโฟกัสมาที่ปุ่มเพิ่ม
  const focusAddButton = () => requestAnimationFrame(() => addButton.current?.focus())

  const saveTool = (values: ToolValues) => {
    if (editingId) {
      setTools(tools.map((tool) => (tool.id === editingId ? { ...tool, ...values } : tool)))
    } else {
      setTools([...tools, { ...values, id: crypto.randomUUID(), kind, usedBy: [], lastCalled: '' }])
      focusAddButton()
    }
    setForm(null)
  }

  return (
    <AppShell page="Tools">
      {(notify) => (
        <>
          <p className="row muted">
            Tools <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <div className="row between page-head">
            <h1>ให้ Agent เรียกระบบภายนอกได้ ระหว่างหรือหลังสนทนา</h1>
            <button ref={addButton} type="button" className="button primary" onClick={() => setForm(EMPTY)}>
              + เพิ่ม Tool
            </button>
          </div>

          <ChoiceGroup label="ประเภท Tool" options={TOOL_KINDS} value={kind} onChange={(id) => setKind(id as ToolKind)} />

          <div className="tool-help">
            {TOOL_KINDS.map((item) => (
              <div key={item.id}>
                <h2>{item.title}</h2>
                <p className="muted">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="calls-container">
            {shown.length > 0 ? (
              <table className="data-table tool-table">
                <caption className="visually-hidden">{TOOL_KINDS.find((item) => item.id === kind)?.label}</caption>
                <thead>
                  <tr>
                    <th scope="col">ชื่อ</th>
                    <th scope="col">{kind === 'api' ? 'ทำอะไร' : 'เซิร์ฟเวอร์'}</th>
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
                        {kind === 'api' && <strong>{tool.method} </strong>}
                        {tool.target}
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
                <h2>{kind === 'api' ? 'เพิ่ม Tool แรกของคุณ' : 'เชื่อมเซิร์ฟเวอร์ MCP แรกของคุณ'}</h2>
                <button type="button" className="button primary" onClick={() => setForm(EMPTY)}>
                  + {newToolLabel}
                </button>
                {kind === 'api' && (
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
            <ToolDialog
              title={editingId ? 'แก้ไข Tool' : newToolLabel}
              kind={kind}
              initial={form}
              existingNames={tools.filter((tool) => tool.id !== editingId).map((tool) => tool.name)}
              onCancel={() => setForm(null)}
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
                setTools(tools.filter((tool) => tool !== deleting))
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
