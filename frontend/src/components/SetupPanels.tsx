import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { getPublishedNames } from '../data/agents'
import { PBX_ROUTES, TEAM_SLOTS } from '../data/telephony'
import type { PhoneNumber } from '../data/telephony'
import { ChoiceGroup } from './ChoiceGroup'
import { Select } from './Select'

const toOptions = (items: string[]) => items.map((item) => ({ id: item, label: item }))

interface BotnoiNumberProps {
  freeNumbers: string[]
  onAdd: (number: PhoneNumber) => void
}

export function BotnoiNumberSetup({ freeNumbers, onAdd }: BotnoiNumberProps) {
  const [picked, setPicked] = useState(freeNumbers[0])
  const [agents] = useState(getPublishedNames)
  const [agent, setAgent] = useState(agents[0])
  const [outbound, setOutbound] = useState(false)
  // เบอร์ที่เพิ่งเปิดใช้จะหายจากรายการ จึงเลื่อนไปเบอร์ว่างถัดไป
  const number = freeNumbers.includes(picked) ? picked : freeNumbers[0]

  if (!number) return <p>ใช้เบอร์ว่างครบทุกเบอร์แล้ว</p>

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onAdd({ number, agent, outbound })
        setOutbound(false)
      }}
    >
      <ol className="setup-steps">
        <li>
          <h3>เลือกเบอร์ที่ว่าง</h3>
          <ChoiceGroup label="เบอร์ที่ว่าง" options={toOptions(freeNumbers)} value={number} onChange={setPicked} />
        </li>
        <li>
          <h3>เลือก Agent ที่รับสายเบอร์นี้</h3>
          <Select label="Agent ที่รับสาย" options={agents} value={agent} onChange={setAgent} />
        </li>
        <li>
          <h3>
            เปิดโทรออก <span className="muted">(ไม่บังคับ)</span>
          </h3>
          <label className="check">
            <input type="checkbox" checked={outbound} onChange={(event) => setOutbound(event.target.checked)} />
            ให้ Agent ใช้เบอร์นี้โทรออกได้ด้วย
          </label>
        </li>
      </ol>
      <button type="submit" className="button primary">
        เริ่มใช้ {number}
      </button>
    </form>
  )
}

export function TeamSetup({ onDone }: { onDone: (message: string) => void }) {
  const [slot, setSlot] = useState(TEAM_SLOTS[0])
  const [booked, setBooked] = useState('')

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setBooked(slot)
        onDone(`นัดทีม Botnoi ${slot} แล้ว (จำลอง)`)
      }}
    >
      <h3>เลือกเวลาที่สะดวก</h3>
      <ChoiceGroup label="เวลานัด" options={toOptions(TEAM_SLOTS)} value={slot} onChange={setSlot} />
      <p className="muted setup-note">{booked ? `นัดไว้: ${booked}` : 'ทีมจะช่วยย้ายเบอร์เดิมมาใช้กับ Agent ให้'}</p>
      <button type="submit" className="button primary" disabled={slot === booked}>
        {booked ? 'เปลี่ยนเวลานัด' : 'นัดทีม'}
      </button>
    </form>
  )
}

export function PbxSetup({ onDone }: { onDone: (message: string) => void }) {
  const [server, setServer] = useState('')
  const [route, setRoute] = useState(PBX_ROUTES[0].id)
  const [agents] = useState(getPublishedNames)
  const [agent, setAgent] = useState(agents[0])
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d{1,5})?$/i.test(server.trim())) {
      setError('กรุณาใส่ที่อยู่ SIP server เช่น sip.example.com หรือ sip.example.com:5060')
      input.current?.focus()
      return
    }
    onDone(`บันทึก SIP trunk ${server.trim()} แล้ว (จำลอง ยังไม่ได้เชื่อมต่อจริง)`)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label className="field">
        SIP server
        <input
          ref={input}
          type="text"
          placeholder="sip.example.com:5060"
          autoCapitalize="none"
          spellCheck={false}
          value={server}
          aria-invalid={Boolean(error)}
          aria-describedby="sip-error"
          onChange={(event) => {
            setServer(event.target.value)
            setError('')
          }}
        />
      </label>
      <p id="sip-error" className="field-error" role="alert">
        {error}
      </p>
      <h3>Route</h3>
      <ChoiceGroup label="Route" options={PBX_ROUTES} value={route} onChange={setRoute} />
      <h3>Agent</h3>
      <Select label="Agent ที่ใช้เบอร์นี้" options={agents} value={agent} onChange={setAgent} />
      <p className="setup-note">
        <button type="submit" className="button primary">
          บันทึก SIP trunk
        </button>
      </p>
    </form>
  )
}
