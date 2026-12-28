import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { ChatChannel } from '../data/chatChannels'
import { Dialog } from './Dialog'

interface ChatChannelDialogProps {
  channel: ChatChannel
  agent: string
  /** ค่าที่เชื่อมไว้ ว่างคือยังไม่เชื่อม */
  current: string
  onCancel: () => void
  onSave: (value: string) => void
  onDisconnect: () => void
}

export function ChatChannelDialog({ channel, agent, current, onCancel, onSave, onDisconnect }: ChatChannelDialogProps) {
  const [value, setValue] = useState(current)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsed = channel.parse(value.trim())
    if (parsed) return onSave(parsed)
    setError(channel.error)
    input.current?.focus()
  }

  return (
    <Dialog title={`${current ? 'ตั้งค่า' : 'เชื่อมต่อ'} ${channel.name}`} onClose={onCancel}>
      <form onSubmit={handleSubmit} noValidate>
        <p className="muted">ลูกค้าที่ทักจากช่องทางนี้จะได้คุยกับ {agent}</p>
        <label className="field">
          {channel.field}
          <input
            ref={input}
            type="text"
            placeholder={channel.placeholder}
            autoCapitalize="none"
            spellCheck={false}
            value={value}
            aria-invalid={Boolean(error)}
            aria-describedby="chat-channel-error"
            onChange={(event) => {
              setValue(event.target.value)
              setError('')
            }}
          />
        </label>
        <p id="chat-channel-error" className="field-error" role="alert">
          {error}
        </p>
        {current && (
          <button type="button" className="text-button disconnect" onClick={onDisconnect}>
            ยกเลิกการเชื่อมต่อ
          </button>
        )}
        <div className="dialog-actions">
          <button type="button" className="button" onClick={onCancel}>
            ยกเลิก
          </button>
          <button type="submit" className="button primary">
            {current ? 'บันทึก' : 'เชื่อมต่อ'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
