import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { getPublishedNames } from '../data/agents'
import { PBX_ROUTES, TEAM_SLOTS } from '../data/telephony'
import type { PhoneNumber } from '../data/telephony'
import { ChoiceGroup } from './ChoiceGroup'
import { NavIcon } from './Icons'
import { Select } from './Select'
import { SimCard, Switch } from './SimCard'
import { t } from '../i18n'

interface BotnoiNumberProps {
  freeNumbers: string[]
  onAdd: (number: PhoneNumber) => void
}

/** เลือกซิมว่าง ตั้งค่า แล้วเห็นซิมใบจริงเปลี่ยนตามทันที */
export function BotnoiNumberSetup({ freeNumbers, onAdd }: BotnoiNumberProps) {
  const [picked, setPicked] = useState(freeNumbers[0])
  const [agents] = useState(getPublishedNames)
  const [agent, setAgent] = useState(agents[0])
  const [outbound, setOutbound] = useState(false)
  // เบอร์ที่เพิ่งเปิดใช้จะหายจากรายการ จึงเลื่อนไปเบอร์ว่างถัดไป
  const number = freeNumbers.includes(picked) ? picked : freeNumbers[0]

  if (!number) return <p>{t('ใช้เบอร์ว่างครบทุกเบอร์แล้ว ถ้าต้องการเพิ่ม เลือก “ให้ทีม Botnoi ตั้งค่าให้” ได้')}</p>

  return (
    <form
      className="new-sim"
      onSubmit={(event) => {
        event.preventDefault()
        onAdd({ number, agent, outbound })
        setOutbound(false)
      }}
    >
      <ol className="setup-steps">
        <li>
          <h3>{t('เลือกเบอร์ที่ว่าง')}</h3>
          <div className="free-sims" data-tour="number-free" role="radiogroup" aria-label={t('เบอร์ที่ว่าง')}>
            {freeNumbers.map((item) => (
              <label key={item}>
                <input type="radio" name="free-number" className="visually-hidden" checked={item === number} onChange={() => setPicked(item)} />
                <i className="sim-chip" aria-hidden="true" />
                {item}
              </label>
            ))}
          </div>
        </li>
        <li data-tour="number-agent">
          <h3>{t('ให้ใครรับสายเบอร์นี้')}</h3>
          <Select label="Agent" options={agents} value={agent} onChange={setAgent} />
        </li>
        <li data-tour="number-outbound">
          <h3>
            {t('ใช้โทรหาลูกค้าด้วยไหม')} <span className="muted">{t('(ไม่บังคับ)')}</span>
          </h3>
          <Switch label={t('ใช้เบอร์นี้โทรออก')} checked={outbound} onChange={setOutbound} />
        </li>
      </ol>
      <div className="new-sim-result">
        <SimCard key={number} number={number} agent={agent} outbound={outbound} />
        <button type="submit" className="button primary" data-tour="number-start">
          {t`เริ่มใช้ ${number}`}
        </button>
      </div>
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
        onDone(t`นัดทีม Botnoi ${slot} แล้ว (จำลอง)`)
      }}
    >
      <p className="muted">{t('ทีมจะช่วยย้ายเบอร์เดิมของคุณมาใช้กับ Agent ให้ แค่เลือกเวลาที่สะดวก')}</p>
      <div className="team-slots" role="radiogroup" aria-label={t('เวลานัด')}>
        {TEAM_SLOTS.map((item) => {
          const [weekday, day, month, time] = item.split(' ')
          return (
            <label key={item}>
              <input type="radio" name="team-slot" className="visually-hidden" checked={item === slot} onChange={() => setSlot(item)} />
              <span className="slot-day">
                {weekday}
                <b>{day}</b>
                {month}
              </span>
              <span>
                <strong>{t`${time} น.`}</strong>
                {item === booked && <span className="slot-booked">{t('นัดไว้แล้ว')}</span>}
              </span>
            </label>
          )
        })}
      </div>
      <button type="submit" className="button primary" disabled={slot === booked}>
        {booked ? t('เปลี่ยนเวลานัด') : t('นัดทีม')}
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
      setError(t('กรุณาใส่ที่อยู่ SIP server เช่น sip.example.com หรือ sip.example.com:5060'))
      input.current?.focus()
      return
    }
    onDone(t`บันทึก SIP trunk ${server.trim()} แล้ว (จำลอง ยังไม่ได้เชื่อมต่อจริง)`)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className={`trunk ${route}`} aria-hidden="true">
        <span>
          <NavIcon name="phone" />
          {t('PBX ของคุณ')}
          <code>{server.trim() || 'sip.example.com'}</code>
        </span>
        <i />
        <span>
          <NavIcon name="agents" />
          {agent}
        </span>
      </div>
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
      <h3>{t('ใช้ทำอะไร (route)')}</h3>
      <ChoiceGroup label="Route" options={PBX_ROUTES} value={route} onChange={setRoute} />
      <h3>{t('Agent ที่ใช้เบอร์นี้')}</h3>
      <Select label="Agent" options={agents} value={agent} onChange={setAgent} />
      <p className="setup-note">
        <button type="submit" className="button primary">
          {t('บันทึก SIP trunk')}
        </button>
      </p>
    </form>
  )
}
