import { useState } from 'react'
import { loadAgentsOf } from '../data/chatbots'
import { Dialog } from './Dialog'
import type { Mode } from './Sidebar'

interface BindAgentsDialogProps {
  mode: Mode
  setName: string
  initial: string[]
  onCancel: () => void
  onSave: (agents: string[]) => void
}

export function BindAgentsDialog({ mode, setName, initial, onCancel, onSave }: BindAgentsDialogProps) {
  const [names] = useState(() => loadAgentsOf(mode).map((agent) => agent.name))
  const [selected, setSelected] = useState(initial)

  return (
    <Dialog title={`ผูก “${setName}” กับ Agent`} onClose={onCancel}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          // รายการนี้มีแค่ Agent ของฝั่งที่เปิดอยู่ จึงคงที่ผูกไว้จากอีกฝั่ง
          const others = initial.filter((agent) => !names.includes(agent))
          onSave([...names.filter((agent) => selected.includes(agent)), ...others])
        }}
      >
        <fieldset>
          <legend className="bind-legend muted">Agent ที่เลือกจะใช้เอกสารในชุดนี้ตอบคำถาม</legend>
          {names.map((agent) => (
            <label key={agent} className="start-option">
              <input
                type="checkbox"
                checked={selected.includes(agent)}
                onChange={(event) =>
                  setSelected(event.target.checked ? [...selected, agent] : selected.filter((item) => item !== agent))
                }
              />
              <strong>{agent}</strong>
            </label>
          ))}
        </fieldset>
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            ยกเลิก
          </button>
          <button type="submit" className="button primary">
            บันทึก
          </button>
        </div>
      </form>
    </Dialog>
  )
}
