import { useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { NavIcon } from '../components/Icons'
import { Select } from '../components/Select'
import { BotnoiNumberSetup, PbxSetup, TeamSetup } from '../components/SetupPanels'
import { getPublishedNames } from '../data/agents'
import { useReloadOnReturn } from '../data/storage'
import { FREE_NUMBERS, SETUP_OPTIONS, loadNumbers, saveNumbers } from '../data/telephony'
import type { PhoneNumber, SetupId } from '../data/telephony'

/** Mockup: ยังไม่ได้เปิดเบอร์หรือเชื่อมต่อจริง เบอร์ที่แก้จะจำไว้จนกว่าจะปิดแท็บ */
export function TelephonySetup() {
  const [numbers, setNumbers] = useState(loadNumbers)
  const [agents] = useState(getPublishedNames)
  const [setup, setSetup] = useState<SetupId | null>(null)
  const panelHeading = useRef<HTMLHeadingElement>(null)

  useReloadOnReturn()

  const option = SETUP_OPTIONS.find((item) => item.id === setup)
  const freeNumbers = FREE_NUMBERS.filter((free) => !numbers.some((item) => item.number === free))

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
    <AppShell page="ช่องทาง">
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
          <h1 className="setup-title">ตั้งค่าเบอร์โทรศัพท์</h1>
          <p className="muted">เลือกวิธีที่เหมาะกับคุณ · ยังไม่มีค่าใช้จ่ายจนกว่าจะเริ่มโทร</p>

          <ul className="setup-cards">
            {SETUP_OPTIONS.map((item) => (
              <li key={item.id} className={item.id === setup ? 'selected' : undefined}>
                <div className="setup-card-head">
                  <span className="channel-icon">
                    <NavIcon name={item.icon} />
                  </span>
                  {item.badge && <span className={item.id === 'botnoi' ? 'channel-status recommended' : 'channel-status'}>{item.badge}</span>}
                </div>
                <h2>{item.title}</h2>
                <p className="muted">{item.detail}</p>
                <button
                  type="button"
                  className={item.id === 'botnoi' ? 'button primary' : 'button'}
                  aria-label={`เลือก ${item.title}`}
                  aria-expanded={item.id === setup}
                  onClick={() => chooseSetup(item.id)}
                >
                  {item.id === setup ? 'เลือกอยู่' : 'เลือก'}
                </button>
              </li>
            ))}
          </ul>

          {option && (
            <section className="setup-panel" aria-labelledby="setup-heading">
              <h2 id="setup-heading" ref={panelHeading} tabIndex={-1}>
                {option.title}
              </h2>
              {setup === 'botnoi' && (
                <BotnoiNumberSetup
                  freeNumbers={freeNumbers}
                  onAdd={(added) => {
                    updateNumbers([...numbers, added])
                    notify(`เริ่มใช้ ${added.number} กับ ${added.agent} แล้ว (จำลอง)`)
                  }}
                />
              )}
              {setup === 'team' && <TeamSetup onDone={notify} />}
              {setup === 'pbx' && <PbxSetup onDone={notify} />}
            </section>
          )}

          <section className="numbers" aria-labelledby="numbers-heading">
            <h2 id="numbers-heading">เบอร์ที่ใช้อยู่ ({numbers.length})</h2>
            <ul>
              {numbers.map((item) => (
                <li key={item.number}>
                  <strong>{item.number}</strong>
                  <label className="check">
                    <input
                      type="checkbox"
                      aria-label={`ใช้ ${item.number} โทรออก`}
                      checked={item.outbound}
                      onChange={(event) => {
                        const outbound = event.target.checked
                        updateNumbers(numbers.map((other) => (other === item ? { ...item, outbound } : other)))
                        notify(`${outbound ? 'เปิด' : 'ปิด'}โทรออกของ ${item.number} แล้ว`)
                      }}
                    />
                    ใช้โทรออก
                  </label>
                  <Select
                    label="Agent ที่รับสาย"
                    options={agents}
                    value={item.agent}
                    onChange={(agent) => {
                      updateNumbers(numbers.map((other) => (other === item ? { ...item, agent } : other)))
                      notify(`${item.number} เปลี่ยนให้ ${agent} รับสายแล้ว`)
                    }}
                  />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </AppShell>
  )
}
