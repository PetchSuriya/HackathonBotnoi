import { useState } from 'react'
import { getPublishedNames } from '../data/agents'
import type { Channel } from '../data/channels'
import { Dialog } from './Dialog'

interface ChannelDialogProps {
  channel: Channel
  onCancel: () => void
  onSave: (lines: Channel['lines']) => void
  onDisconnect: () => void
}

/** ใช้ทั้งตอนเชื่อมต่อครั้งแรกและตอนตั้งค่า ยกเว้นเบอร์โทรศัพท์ที่มีหน้าตั้งค่าแยก */
export function ChannelDialog({ channel, onCancel, onSave, onDisconnect }: ChannelDialogProps) {
  const [agents] = useState(getPublishedNames)
  // Agent เดิมอาจเปลี่ยนชื่อหรือถูกลบไปแล้ว
  const [lines, setLines] = useState(() => channel.lines.map((line) => (agents.includes(line.agent) ? line : { ...line, agent: agents[0] })))
  const connected = channel.status === 'connected'

  return (
    <Dialog title={connected ? `ตั้งค่า ${channel.name}` : `เชื่อมต่อ ${channel.name}`} onClose={onCancel}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSave(lines)
        }}
      >
        <p className="muted">เลือก Agent ที่จะรับสายจากช่องทางนี้</p>
        {lines.map((line, index) => (
          <label key={line.label} className="field">
            {line.label}
            <select
              value={line.agent}
              onChange={(event) =>
                setLines(lines.map((item, i) => (i === index ? { ...item, agent: event.target.value } : item)))
              }
            >
              {agents.map((agent) => (
                <option key={agent}>{agent}</option>
              ))}
            </select>
          </label>
        ))}
        {connected && (
          <button type="button" className="text-button disconnect" onClick={onDisconnect}>
            ยกเลิกการเชื่อมต่อ
          </button>
        )}
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            ยกเลิก
          </button>
          <button type="submit" className="button primary">
            {connected ? 'บันทึก' : 'เชื่อมต่อ'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
