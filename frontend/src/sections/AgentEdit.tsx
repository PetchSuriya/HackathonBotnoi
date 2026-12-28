import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { AgentBindings } from '../components/AgentBindings'
import { AppShell } from '../components/AppShell'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { TestCallDrawer } from '../components/TestCallDrawer'
import type { Mode } from '../components/Sidebar'
import {
  LANGUAGES,
  MAX_PROMPT,
  REQUIRED_FIELDS,
  SPEEDS,
  TEMPLATES,
  VOICES,
  agentStore,
  getAgentErrors,
  getAgentNumbers,
  getAgentUrl,
  getTemplateText,
  getValues,
  updateAgent,
} from '../data/agents'
import type { Agent, AgentField, AgentValues } from '../data/agents'
import { chatAgentStore, getAllAgentNames } from '../data/chatbots'
import type { ChatAgent } from '../data/chatbots'
import { loadSets } from '../data/knowledge'
import { useReloadOnReturn } from '../data/storage'
import { loadTools } from '../data/tools'

const toOptions = (items: string[]) => items.map((item) => ({ id: item, label: item }))
const focusField = (id: AgentField) => document.getElementById(`agent-${id}`)?.focus()

// ลำดับที่ติ๊กไม่มีผล จึงเรียงก่อนเทียบว่าแก้ไปหรือยัง
const snapshot = (values: AgentValues) => JSON.stringify({ ...values, tools: values.tools.toSorted(), sets: values.sets.toSorted() })

const CREATED_NOTES: Record<string, string> = {
  chat: 'สร้างแบบร่างจากที่คุยกันแล้ว ตรวจคำทักทายและคำสั่งก่อนเผยแพร่',
  template: 'สร้างแบบร่างจาก template แล้ว ปรับข้อความให้เข้ากับธุรกิจของคุณก่อนเผยแพร่',
  manual: 'สร้างแบบร่างแล้ว ใส่คำทักทายและคำสั่ง แล้วเผยแพร่ได้เลย',
}

const LIST: Record<Mode, { label: 'Agents' | 'Chatbots'; href: string }> = {
  voice: { label: 'Agents', href: '/agents.html' },
  chat: { label: 'Chatbots', href: '/chatbots.html' },
}

/** หน้านี้ใช้ทั้งสองฝั่ง ฝั่ง Chat มี &mode=chat ใน URL Mockup: ค่าที่บันทึกจะจำไว้จนกว่าจะปิดแท็บ */
export function AgentEdit() {
  const [{ mode, agent }] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    const mode: Mode = params.get('mode') === 'chat' ? 'chat' : 'voice'
    const agents: (Agent | ChatAgent)[] = mode === 'chat' ? chatAgentStore.load() : agentStore.load()
    return { mode, agent: agents.find((item) => item.id === params.get('id')) }
  })
  useReloadOnReturn()

  return (
    <AppShell mode={mode} page={LIST[mode].label}>
      {(notify) =>
        agent ? (
          <AgentEditor mode={mode} initial={agent} notify={notify} />
        ) : (
          <>
            <Breadcrumb mode={mode}>ไม่พบ Agent</Breadcrumb>
            <h1 className="setup-title">ไม่พบ Agent นี้</h1>
            <p className="muted">อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง</p>
            <p className="agent-missing">
              <a className="button primary" href={LIST[mode].href}>
                ดู Agent ทั้งหมด
              </a>
            </p>
          </>
        )
      }
    </AppShell>
  )
}

function Breadcrumb({ mode, children }: { mode: Mode; children: ReactNode }) {
  return (
    <p className="row muted">
      <span>
        <a className="crumb" href={LIST[mode].href}>
          {LIST[mode].label}
        </a>{' '}
        / {children}
      </span>
      <span className="tag">ข้อมูลจำลอง</span>
    </p>
  )
}

function AgentEditor({ mode, initial, notify }: { mode: Mode; initial: Agent | ChatAgent; notify: (message: string) => void }) {
  const [agent, setAgent] = useState(initial)
  const [saved, setSaved] = useState(() => getValues(initial))
  const [values, setValues] = useState(saved)
  const [errors, setErrors] = useState<Partial<Record<AgentField, string>>>({})
  const [createdNote, setCreatedNote] = useState(() => CREATED_NOTES[new URLSearchParams(window.location.search).get('created') ?? ''])
  const [tools] = useState(loadTools)
  const [sets] = useState(loadSets)
  const [testing, setTesting] = useState(false)

  const isChat = mode === 'chat'
  const published = agent.status === 'เผยแพร่แล้ว'
  const isDirty = snapshot(values) !== snapshot(saved)
  /** ฝั่ง Voice คือเบอร์ที่รับสาย ฝั่ง Chat คือช่องทางที่เลือกไว้ */
  const channels = 'channels' in agent ? agent.channels : getAgentNumbers(agent.name)

  const change = (next: Partial<AgentValues>) => {
    setValues({ ...values, ...next })
    setErrors(Object.fromEntries(Object.entries(errors).filter(([field]) => !(field in next))))
  }

  // ออกจากหน้าโดยยังไม่บันทึก ให้เบราว์เซอร์ถามก่อน
  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  const save = (publish: boolean) => {
    const cleaned = {
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      greeting: values.greeting.trim(),
      prompt: values.prompt.trim(),
    }
    const otherNames = getAllAgentNames().filter((name) => name !== agent.name)
    const found = getAgentErrors(cleaned, otherNames, publish)
    setErrors(found)
    const firstError = REQUIRED_FIELDS.find((field) => found[field.id])
    if (firstError) {
      focusField(firstError.id)
      return
    }
    const status = publish ? 'เผยแพร่แล้ว' : 'แบบร่าง'
    setAgent('channels' in agent ? updateAgent(agent, cleaned, status, chatAgentStore) : updateAgent(agent, cleaned, status, agentStore))
    setSaved(cleaned)
    setValues(cleaned)
    if (createdNote) {
      setCreatedNote('')
      window.history.replaceState(null, '', getAgentUrl(agent.id, mode))
    }
    if (!publish) notify(`บันทึกแบบร่าง “${cleaned.name}” แล้ว`)
    else if (published) notify(`บันทึก “${cleaned.name}” แล้ว ${isChat ? 'แชท' : 'สาย'}ถัดไปจะใช้ค่าใหม่`)
    else notify(`เผยแพร่ “${cleaned.name}” แล้ว ${isChat ? 'เชื่อมช่องทางให้ตอบแชท' : 'เลือกเบอร์ให้รับสาย'}ได้เลย`)
  }

  // ต้องมีคำทักทายและคำสั่งก่อน จึงมีอะไรให้ทดสอบ
  const startTest = () => {
    const { greeting, prompt } = getAgentErrors({ ...values, greeting: values.greeting.trim(), prompt: values.prompt.trim() }, [], true)
    if (!greeting && !prompt) return setTesting(true)
    setErrors({ ...errors, ...(greeting && { greeting }), ...(prompt && { prompt }) })
    focusField(greeting ? 'greeting' : 'prompt')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    save(true)
  }

  const fieldProps = (id: AgentField) => ({
    id: `agent-${id}`,
    value: values[id],
    'aria-invalid': Boolean(errors[id]),
    'aria-describedby': `agent-${id}-error`,
  })
  const fieldError = (id: AgentField) => (
    <p id={`agent-${id}-error`} className="field-error" role="alert">
      {errors[id]}
    </p>
  )

  return (
    <>
      <Breadcrumb mode={mode}>{agent.name}</Breadcrumb>
      <div className="row agent-title">
        <h1>{agent.name}</h1>
        <span className={`result ${published ? 'success' : 'draft'}`}>
          <i />
          {agent.status}
        </span>
        {!isChat && (
          <button type="button" className="button test-call-button" onClick={startTest}>
            ทดสอบโทร
          </button>
        )}
      </div>
      {createdNote && <p className="agent-note">{createdNote}</p>}

      <form className="calls-container" onSubmit={handleSubmit} noValidate>
        <div className="agent-edit">
          <div className="agent-sections">
            <section aria-labelledby="agent-basics">
              <h2 id="agent-basics">ข้อมูลทั่วไป</h2>
              <label className="field">
                ชื่อ Agent
                <input type="text" maxLength={60} {...fieldProps('name')} onChange={(event) => change({ name: event.target.value })} />
              </label>
              {fieldError('name')}
              <label className="field">
                คำอธิบาย (ไม่บังคับ)
                <input
                  type="text"
                  maxLength={120}
                  placeholder="ให้ทีมรู้ว่า Agent ตัวนี้ทำอะไร"
                  value={values.description}
                  onChange={(event) => change({ description: event.target.value })}
                />
              </label>
            </section>

            <section aria-labelledby="agent-script">
              <h2 id="agent-script">บทสนทนา</h2>
              <label className="field">
                คำทักทาย
                <input
                  type="text"
                  maxLength={200}
                  placeholder="เช่น สวัสดีค่ะ มีอะไรให้ช่วยไหมคะ"
                  {...fieldProps('greeting')}
                  onChange={(event) => change({ greeting: event.target.value })}
                />
              </label>
              <p className="muted field-hint">{isChat ? 'ข้อความแรกที่ Agent ส่งเมื่อเริ่มแชท' : 'ประโยคแรกที่ Agent พูดเมื่อเริ่มสาย'}</p>
              {fieldError('greeting')}
              <label className="field">
                คำสั่ง (prompt)
                <textarea
                  rows={10}
                  maxLength={MAX_PROMPT}
                  placeholder="บอกหน้าที่ กติกา และสิ่งที่ห้ามพูด"
                  {...fieldProps('prompt')}
                  onChange={(event) => change({ prompt: event.target.value })}
                />
              </label>
              <p className="row between muted prompt-hint">
                <span>เขียนเหมือนสั่งงานพนักงานใหม่</span>
                <span>
                  {values.prompt.length.toLocaleString()} / {MAX_PROMPT.toLocaleString()} ตัวอักษร
                </span>
              </p>
              {fieldError('prompt')}
              {/* ตัวอย่างชุดนี้เขียนไว้สำหรับคุยทางโทรศัพท์ */}
              {!isChat && !values.prompt.trim() && (
                <div className="row prompt-templates" role="group" aria-label="เริ่มจากตัวอย่าง">
                  <span className="muted">เริ่มจากตัวอย่าง:</span>
                  {TEMPLATES.map((template) => (
                    <button
                      key={template}
                      type="button"
                      className="button"
                      onClick={() => {
                        const text = getTemplateText(template)
                        change({ prompt: text.prompt, greeting: values.greeting.trim() ? values.greeting : text.greeting })
                        focusField('prompt')
                      }}
                    >
                      {template}
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section aria-labelledby="agent-voice">
              <h2 id="agent-voice">{isChat ? 'ภาษา' : 'เสียงและภาษา'}</h2>
              <div className="field-pair">
                {!isChat && (
                  <label className="field">
                    เสียงพูด
                    <select value={values.voice} onChange={(event) => change({ voice: event.target.value })}>
                      {VOICES.map((voice) => (
                        <option key={voice}>{voice}</option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="field">
                  {isChat ? 'ภาษาที่ใช้ตอบ' : 'ภาษา'}
                  <select value={values.language} onChange={(event) => change({ language: event.target.value })}>
                    {LANGUAGES.map((language) => (
                      <option key={language}>{language}</option>
                    ))}
                  </select>
                </label>
              </div>
              {!isChat && (
                <>
                  <button type="button" className="text-button" onClick={() => notify('การฟังตัวอย่างเสียงยังไม่เปิดใช้งานในตัวอย่างนี้')}>
                    ฟังตัวอย่างเสียง
                  </button>
                  <h3>ความเร็วในการพูด</h3>
                  <ChoiceGroup label="ความเร็วในการพูด" options={toOptions(SPEEDS)} value={values.speed} onChange={(speed) => change({ speed })} />
                </>
              )}
            </section>

            <section aria-labelledby="agent-tools">
              <div className="row between">
                <h2 id="agent-tools">Tools</h2>
                <a className="crumb" href={isChat ? '/chat-tools.html' : '/tools.html'}>
                  จัดการ Tools
                </a>
              </div>
              <p className="muted">ระบบภายนอกที่ Agent เรียกใช้ได้ระหว่างคุย</p>
              <AgentBindings
                legend="Tools ที่ Agent นี้ใช้ได้"
                empty="ยังไม่มี Tool เพิ่มได้ที่หน้า Tools"
                items={tools.map((tool) => {
                  const onlySelf = tool.kind === 'handoff' && tool.agents.every((name) => name === agent.name)
                  return {
                    id: tool.id,
                    name: tool.name,
                    detail: onlySelf ? 'ใช้ไม่ได้ เพราะ Tool นี้ส่งต่อมาที่ Agent ตัวนี้เอง' : tool.description,
                    disabled: onlySelf && !values.tools.includes(tool.id),
                  }
                })}
                selected={values.tools}
                onChange={(next) => change({ tools: next })}
              />
            </section>

            <section aria-labelledby="agent-knowledge">
              <div className="row between">
                <h2 id="agent-knowledge">Knowledge</h2>
                <a className="crumb" href={isChat ? '/chat-knowledge.html' : '/knowledge.html'}>
                  จัดการ Knowledge
                </a>
              </div>
              <p className="muted">เอกสารที่ Agent ใช้ตอบคำถาม</p>
              <AgentBindings
                legend="ชุดความรู้ที่ Agent นี้ใช้"
                empty="ยังไม่มีชุดความรู้ สร้างได้ที่หน้า Knowledge"
                items={sets.map((set) => ({ id: set.id, name: set.name, detail: set.files.length ? `${set.files.length} ไฟล์` : 'ยังไม่มีไฟล์' }))}
                selected={values.sets}
                onChange={(next) => change({ sets: next })}
              />
            </section>
          </div>

          <aside className="agent-summary" aria-label="สรุป">
            <h2>{published ? 'ข้อมูลที่จำเป็น' : 'ก่อนเผยแพร่'}</h2>
            <ul>
              {REQUIRED_FIELDS.map(({ id, label }) => (
                <li key={id}>
                  <span>{label}</span>
                  {values[id].trim() ? (
                    <span className="result success">
                      <i />
                      ครบแล้ว
                    </span>
                  ) : (
                    <button type="button" className="text-button" aria-label={`ใส่${label}`} onClick={() => focusField(id)}>
                      ยังไม่ใส่
                    </button>
                  )}
                </li>
              ))}
              <li>
                <span>Tools</span>
                <span>{values.tools.length ? `${values.tools.length} ตัว` : 'ไม่ใช้'}</span>
              </li>
              <li>
                <span>Knowledge</span>
                <span>{values.sets.length ? `${values.sets.length} ชุด` : 'ไม่ใช้'}</span>
              </li>
            </ul>
            <h2>{isChat ? 'ช่องทาง' : 'เบอร์ที่รับสาย'}</h2>
            {channels.length > 0 && (
              <ul>
                {channels.map((channel) => (
                  <li key={channel}>{channel}</li>
                ))}
              </ul>
            )}
            {!channels.length && isChat && <p className="muted">ยังไม่ได้เลือกช่องทาง</p>}
            {!channels.length && !isChat && (
              <p className="muted">{published ? 'ยังไม่มีเบอร์' : 'เผยแพร่ก่อน แล้วจึงเลือกเบอร์ให้ Agent นี้ได้'}</p>
            )}
            {(published || isChat) && (
              <a className="crumb" href={isChat ? '/chat-channels.html' : '/telephony.html'}>
                {isChat ? 'ตั้งค่าช่องทาง' : 'ตั้งค่าเบอร์โทรศัพท์'}
              </a>
            )}
          </aside>
        </div>

        <div className="save-bar">
          <p className="muted" role="status">
            {isDirty ? 'มีการแก้ไขที่ยังไม่ได้บันทึก' : 'บันทึกครบแล้ว'}
          </p>
          {isDirty && (
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setValues(saved)
                setErrors({})
                focusField('name')
              }}
            >
              คืนค่าเดิม
            </button>
          )}
          {!published && (
            <button type="button" className="button" onClick={() => save(false)}>
              บันทึกแบบร่าง
            </button>
          )}
          <button type="submit" className="button primary">
            {published ? 'บันทึก' : 'เผยแพร่'}
          </button>
        </div>
      </form>

      {testing && <TestCallDrawer values={values} onClose={() => setTesting(false)} />}
    </>
  )
}
