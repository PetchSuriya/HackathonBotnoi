import { useState } from 'react'
import { Dialog } from './Dialog'
import { t } from '../i18n'

interface BindAgentsDialogProps {
  /** ชื่อของสิ่งที่จะผูก เช่น ชุดความรู้หรือ Tool */
  target: string
  hint: string
  /** Agent ที่เลือกได้ */
  names: string[]
  initial: string[]
  onCancel: () => void
  onSave: (agents: string[]) => void
}

export function BindAgentsDialog({ target, hint, names, initial, onCancel, onSave }: BindAgentsDialogProps) {
  const [selected, setSelected] = useState(initial)

  return (
    <Dialog title={t`ผูก “${target}” กับ Agent`} onClose={onCancel}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSave(names.filter((agent) => selected.includes(agent)))
        }}
      >
        <fieldset data-tour="bind-list">
          <legend className="bind-legend muted">{hint}</legend>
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
            {t('ยกเลิก')}
          </button>
          <button type="submit" className="button primary">
            {t('บันทึก')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
