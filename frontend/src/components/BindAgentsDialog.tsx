import { useState } from 'react'
import { loadAgents } from '../data/agents'
import { Dialog } from './Dialog'

interface BindAgentsDialogProps {
  setName: string
  initial: string[]
  onCancel: () => void
  onSave: (agents: string[]) => void
}

export function BindAgentsDialog({ setName, initial, onCancel, onSave }: BindAgentsDialogProps) {
  const [names] = useState(() => loadAgents().map((agent) => agent.name))
  const [selected, setSelected] = useState(initial)

  return (
    <Dialog title={`ผูก “${setName}” กับ Agent`} onClose={onCancel}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSave(names.filter((agent) => selected.includes(agent)))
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
