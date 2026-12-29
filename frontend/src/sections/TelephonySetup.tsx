import { useEffect, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { NavIcon } from '../components/Icons'
import { BotnoiNumberSetup, PbxSetup, TeamSetup } from '../components/SetupPanels'
import { SimCard, Switch } from '../components/SimCard'
import { getPublishedNames } from '../data/agents'
import { useReloadOnReturn } from '../data/storage'
import { FREE_NUMBERS, SETUP_OPTIONS, loadNumbers, saveNumbers } from '../data/telephony'
import type { PhoneNumber, SetupId } from '../data/telephony'

/** Mockup: ยังไม่ได้เปิดเบอร์หรือเชื่อมต่อจริง เบอร์ที่แก้จะจำไว้จนกว่าจะปิดแท็บ */
export function TelephonySetup() {
  const [numbers, setNumbers] = useState(loadNumbers)
  const [agents] = useState(getPublishedNames)
  const [setup, setSetup] = useState<SetupId>('botnoi')
  /** เบอร์ที่เพิ่งเปิดใช้ */
  const [added, setAdded] = useState('')
  const newSim = useRef<HTMLLIElement>(null)
  const panelHeading = useRef<HTMLHeadingElement>(null)

  useReloadOnReturn()

  const option = SETUP_OPTIONS.find((item) => item.id === setup) ?? SETUP_OPTIONS[0]
  const callers = numbers.filter((item) => item.outbound).length
  const freeNumbers = FREE_NUMBERS.filter((free) => !numbers.some((item) => item.number === free))

  // เปิดเบอร์ใหม่แล้วพาไปดูซิมที่เพิ่งเพิ่ม
  useEffect(() => {
    newSim.current?.focus({ preventScroll: true })
    newSim.current?.scrollIntoView({ block: 'center' })
  }, [added])

  const updateNumbers = (next: PhoneNumber[]) => {
    setNumbers(next)
    saveNumbers(next)
  }

  const chooseSetup = (id: SetupId) => {
    setSetup(id)
    requestAnimationFrame(() => {
      const heading = panelHeading.current
      if (!heading) return
      heading.focus({ preventScroll: true })
      // เลื่อนเฉพาะเมื่อขั้นตอนอยู่ต่ำจนมองไม่เห็น เช่นบนมือถือ
      if (heading.getBoundingClientRect().top > window.innerHeight * 0.65) heading.scrollIntoView({ block: 'start' })
    })
  }

  return (
    <AppShell page="ช่องทาง" width="wide">
      {(notify) => (
        <>
          <p className="row muted">
            <span>
              <a className="crumb" href="/channels.html">
                ช่องทาง
              </a>{' '}
              / เบอร์โทรศัพท์
            </span>
            <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <div className="page-head">
            <h1>เบอร์โทรศัพท์ของ Agent</h1>
            <p className={callers ? 'muted' : 'blocked-reason'}>
              ใช้อยู่ {numbers.length} เบอร์ · {callers ? `โทรออกได้ ${callers} เบอร์` : 'ยังไม่มีเบอร์ที่โทรออกได้ เปิด “ใช้โทรออก” อย่างน้อยหนึ่งเบอร์ก่อนใช้หน้าโทรออก'}
            </p>
          </div>

          <ul className="sims" aria-label="เบอร์ที่ใช้อยู่">
            {numbers.map((item) => (
              <li key={item.number} ref={item.number === added ? newSim : undefined} tabIndex={item.number === added ? -1 : undefined}>
                <SimCard number={item.number} agent={item.agent} outbound={item.outbound} cheer={item.number === added}>
                  <div className="sim-settings">
                    <label>
                      <span>Agent ที่รับสาย</span>
                      <select
                        aria-label={`Agent ที่รับสาย ${item.number}`}
                        value={item.agent}
                        onChange={(event) => {
                          const agent = event.target.value
                          updateNumbers(numbers.map((other) => (other === item ? { ...item, agent } : other)))
                          notify(`${item.number} เปลี่ยนให้ ${agent} รับสายแล้ว`)
                        }}
                      >
                        {agents.map((agent) => (
                          <option key={agent}>{agent}</option>
                        ))}
                      </select>
                    </label>
                    <Switch
                      label="ใช้โทรออก"
                      name={`ใช้ ${item.number} โทรออก`}
                      checked={item.outbound}
                      onChange={(outbound) => {
                        updateNumbers(numbers.map((other) => (other === item ? { ...item, outbound } : other)))
                        notify(`${outbound ? 'เปิด' : 'ปิด'}โทรออกของ ${item.number} แล้ว`)
                      }}
                    />
                  </div>
                </SimCard>
              </li>
            ))}
            {!numbers.length && <li className="sims-empty">ยังไม่มีเบอร์ เลือกเบอร์แรกด้านล่างได้เลย</li>}
          </ul>

          <div className="calls-container">
            <section className="add-number" aria-labelledby="add-heading">
              <div className="add-ways">
                <h2 id="add-heading">เพิ่มเบอร์</h2>
                <p className="muted">ยังไม่มีค่าใช้จ่ายจนกว่าจะเริ่มโทร</p>
                <div role="group" aria-label="วิธีเพิ่มเบอร์">
                  {SETUP_OPTIONS.map((item) => (
                    <button key={item.id} type="button" aria-pressed={item.id === setup} onClick={() => chooseSetup(item.id)}>
                      <NavIcon name={item.icon} />
                      <span>
                        <strong>
                          {item.title}
                          {item.badge && <em className={item.id}>{item.badge}</em>}
                        </strong>
                        <span>{item.detail}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div key={setup} className="add-panel">
                <h2 ref={panelHeading} tabIndex={-1}>
                  {option.title}
                </h2>
                {setup === 'botnoi' && (
                  <BotnoiNumberSetup
                    freeNumbers={freeNumbers}
                    onAdd={(number) => {
                      updateNumbers([...numbers, number])
                      setAdded(number.number)
                      notify(`เริ่มใช้ ${number.number} กับ ${number.agent} แล้ว (จำลอง)`)
                    }}
                  />
                )}
                {setup === 'team' && <TeamSetup onDone={notify} />}
                {setup === 'pbx' && <PbxSetup onDone={notify} />}
              </div>
            </section>
          </div>
        </>
      )}
    </AppShell>
  )
}
