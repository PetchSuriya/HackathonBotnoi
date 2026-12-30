import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { AgentBindings } from '../components/AgentBindings'
import { AppShell } from '../components/AppShell'
import { ChoiceGroup } from '../components/ChoiceGroup'
import {
  LANGUAGES,
  MAX_PROMPT,
  REQUIRED_FIELDS,
  SPEEDS,
  TEMPLATES,
  VOICES,
  getAgentErrors,
  getAgentNumbers,
  getTemplateText,
  getValues,
  loadAgents,
  updateAgent,
} from '../data/agents'
import type { Agent, AgentField, AgentValues } from '../data/agents'
import { loadSets } from '../data/knowledge'
import { useReloadOnReturn } from '../data/storage'
import { loadTools } from '../data/tools'
import { t } from '../i18n'

const toOptions = (items: string[]) => items.map((item) => ({ id: item, label: item }))
const focusField = (id: AgentField) => document.getElementById(`agent-${id}`)?.focus()

// ลำดับที่ติ๊กไม่มีผล จึงเรียงก่อนเทียบว่าแก้ไปหรือยัง
const snapshot = (values: AgentValues) => JSON.stringify({ ...values, tools: values.tools.toSorted(), sets: values.sets.toSorted() })

const CREATED_NOTES: Record<string, string> = {
  chat: t('สร้างแบบร่างแล้ว การคุยเพื่อสร้างยังไม่เปิดใช้งานในตัวอย่างนี้ จึงร่างคำสั่งจากคำอธิบายให้ก่อน'),
  template: t('สร้างแบบร่างจาก template แล้ว ปรับข้อความให้เข้ากับธุรกิจของคุณก่อนเผยแพร่'),
  manual: t('สร้างแบบร่างแล้ว ใส่คำทักทายและคำสั่ง แล้วเผยแพร่ได้เลย'),
}

/** Mockup: ค่าที่บันทึกจะจำไว้จนกว่าจะปิดแท็บ */
export function AgentEdit() {
  const [agent] = useState(() => {
    const id = new URLSearchParams(window.location.search).get('id')
    return loadAgents().find((item) => item.id === id)
  })
  useReloadOnReturn()

  return (
    <AppShell page="Agents">
      {(notify) =>
        agent ? (
          <AgentEditor initial={agent} notify={notify} />
        ) : (
          <>
            <Breadcrumb>{t('ไม่พบ Agent')}</Breadcrumb>
            <h1 className="setup-title">{t('ไม่พบ Agent นี้')}</h1>
            <p className="muted">{t('อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง')}</p>
            <p className="agent-missing">
              <a className="button primary" href="/agents.html">
                {t('ดู Agent ทั้งหมด')}
              </a>
            </p>
          </>
        )
      }
    </AppShell>
  )
}

function Breadcrumb({ children }: { children: ReactNode }) {
  return (
    <p className="row muted">
      <span>
        <a className="crumb" href="/agents.html">
          Agents
        </a>{' '}
        / {children}
      </span>
      <span className="tag">{t('ข้อมูลจำลอง')}</span>
    </p>
  )
}

function AgentEditor({ initial, notify }: { initial: Agent; notify: (message: string) => void }) {
  const [agent, setAgent] = useState(initial)
  const [saved, setSaved] = useState(() => getValues(initial))
  const [values, setValues] = useState(saved)
  const [errors, setErrors] = useState<Partial<Record<AgentField, string>>>({})
  const [createdNote, setCreatedNote] = useState(() => CREATED_NOTES[new URLSearchParams(window.location.search).get('created') ?? ''])
  const [tools] = useState(loadTools)
  const [sets] = useState(loadSets)

  const published = agent.status === t('เผยแพร่แล้ว')
  const isDirty = snapshot(values) !== snapshot(saved)
  const numbers = getAgentNumbers(agent.name)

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
    const otherNames = loadAgents()
      .filter((item) => item.id !== agent.id)
      .map((item) => item.name)
    const found = getAgentErrors(cleaned, otherNames, publish)
    setErrors(found)
    const firstError = REQUIRED_FIELDS.find((field) => found[field.id])
    if (firstError) {
      focusField(firstError.id)
      return
    }
    setAgent(updateAgent(agent, cleaned, publish ? t('เผยแพร่แล้ว') : t('แบบร่าง')))
    setSaved(cleaned)
    setValues(cleaned)
    if (createdNote) {
      setCreatedNote('')
      window.history.replaceState(null, '', `?id=${encodeURIComponent(agent.id)}`)
    }
    if (!publish) notify(t`บันทึกแบบร่าง “${cleaned.name}” แล้ว`)
    else if (published) notify(t`บันทึก “${cleaned.name}” แล้ว สายถัดไปจะใช้ค่าใหม่`)
    else notify(t`เผยแพร่ “${cleaned.name}” แล้ว เลือกเบอร์ให้รับสายได้เลย`)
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
      <Breadcrumb>{agent.name}</Breadcrumb>
      <div className="row agent-title">
        <h1>{agent.name}</h1>
        <span className={`result ${published ? 'success' : 'draft'}`}>
          <i />
          {agent.status}
        </span>
      </div>
      {createdNote && <p className="agent-note">{createdNote}</p>}

      <form className="calls-container" onSubmit={handleSubmit} noValidate>
        <div className="agent-edit">
          <div className="agent-sections">
            <section aria-labelledby="agent-basics">
              <h2 id="agent-basics">{t('ข้อมูลทั่วไป')}</h2>
              <label className="field">
                {t('ชื่อ Agent')}
                <input type="text" maxLength={60} {...fieldProps('name')} onChange={(event) => change({ name: event.target.value })} />
              </label>
              {fieldError('name')}
              <label className="field">
                {t('คำอธิบาย (ไม่บังคับ)')}
                <input
                  type="text"
                  maxLength={120}
                  placeholder={t('ให้ทีมรู้ว่า Agent ตัวนี้ทำอะไร')}
                  value={values.description}
                  onChange={(event) => change({ description: event.target.value })}
                />
              </label>
            </section>

            <section aria-labelledby="agent-script">
              <h2 id="agent-script">{t('บทสนทนา')}</h2>
              <label className="field" data-tour="agent-greeting">
                {t('คำทักทาย')}
                <input
                  type="text"
                  maxLength={200}
                  placeholder={t('เช่น สวัสดีค่ะ มีอะไรให้ช่วยไหมคะ')}
                  {...fieldProps('greeting')}
                  onChange={(event) => change({ greeting: event.target.value })}
                />
              </label>
              <p className="muted field-hint">{t('ประโยคแรกที่ Agent พูดเมื่อเริ่มสาย')}</p>
              {fieldError('greeting')}
              <label className="field" data-tour="agent-prompt">
                {t('คำสั่ง (prompt)')}
                <textarea
                  rows={10}
                  maxLength={MAX_PROMPT}
                  placeholder={t('บอกหน้าที่ กติกา และสิ่งที่ห้ามพูด')}
                  {...fieldProps('prompt')}
                  onChange={(event) => change({ prompt: event.target.value })}
                />
              </label>
              <p className="row between muted prompt-hint">
                <span>{t('เขียนเหมือนสั่งงานพนักงานใหม่')}</span>
                <span>
                  {t`${values.prompt.length.toLocaleString()} / ${MAX_PROMPT.toLocaleString()} ตัวอักษร`}
                </span>
              </p>
              {fieldError('prompt')}
              {!values.prompt.trim() && (
                <div className="row prompt-templates" role="group" aria-label={t('เริ่มจากตัวอย่าง')}>
                  <span className="muted">{t('เริ่มจากตัวอย่าง:')}</span>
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
              <h2 id="agent-voice">{t('เสียงและภาษา')}</h2>
              <div className="field-pair" data-tour="agent-voice">
                <label className="field">
                  {t('เสียงพูด')}
                  <select value={values.voice} onChange={(event) => change({ voice: event.target.value })}>
                    {VOICES.map((voice) => (
                      <option key={voice}>{voice}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  {t('ภาษา')}
                  <select value={values.language} onChange={(event) => change({ language: event.target.value })}>
                    {LANGUAGES.map((language) => (
                      <option key={language}>{language}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="button" className="text-button" onClick={() => notify(t('การฟังตัวอย่างเสียงยังไม่เปิดใช้งานในตัวอย่างนี้'))}>
                {t('ฟังตัวอย่างเสียง')}
              </button>
              <h3>{t('ความเร็วในการพูด')}</h3>
              <ChoiceGroup label={t('ความเร็วในการพูด')} options={toOptions(SPEEDS)} value={values.speed} onChange={(speed) => change({ speed })} />
            </section>

            <section aria-labelledby="agent-tools">
              <div className="row between">
                <h2 id="agent-tools">Tools</h2>
                <a className="crumb" href="/tools.html">
                  {t('จัดการ Tools')}
                </a>
              </div>
              <p className="muted">{t('ระบบภายนอกที่ Agent เรียกใช้ได้ระหว่างคุย')}</p>
              <AgentBindings
                legend={t('Tools ที่ Agent นี้ใช้ได้')}
                empty={t('ยังไม่มี Tool เพิ่มได้ที่หน้า Tools')}
                items={tools.map((tool) => {
                  const onlySelf = tool.kind === 'handoff' && tool.agents.every((name) => name === agent.name)
                  return {
                    id: tool.id,
                    name: tool.name,
                    detail: onlySelf ? t('ใช้ไม่ได้ เพราะ Tool นี้ส่งต่อมาที่ Agent ตัวนี้เอง') : tool.description,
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
                <a className="crumb" href="/knowledge.html">
                  {t('จัดการ Knowledge')}
                </a>
              </div>
              <p className="muted">{t('เอกสารที่ Agent ใช้ตอบคำถาม')}</p>
              <AgentBindings
                legend={t('ชุดความรู้ที่ Agent นี้ใช้')}
                empty={t('ยังไม่มีชุดความรู้ สร้างได้ที่หน้า Knowledge')}
                items={sets.map((set) => ({ id: set.id, name: set.name, detail: set.files.length ? t`${set.files.length} ไฟล์` : t('ยังไม่มีไฟล์') }))}
                selected={values.sets}
                onChange={(next) => change({ sets: next })}
              />
            </section>
          </div>

          <aside className="agent-summary" aria-label={t('สรุป')}>
            <h2>{published ? t('ข้อมูลที่จำเป็น') : t('ก่อนเผยแพร่')}</h2>
            <ul>
              {REQUIRED_FIELDS.map(({ id, label }) => (
                <li key={id}>
                  <span>{label}</span>
                  {values[id].trim() ? (
                    <span className="result success">
                      <i />
                      {t('ครบแล้ว')}
                    </span>
                  ) : (
                    <button type="button" className="text-button" aria-label={t`ใส่${label}`} onClick={() => focusField(id)}>
                      {t('ยังไม่ใส่')}
                    </button>
                  )}
                </li>
              ))}
              <li>
                <span>Tools</span>
                <span>{values.tools.length ? t`${values.tools.length} ตัว` : t('ไม่ใช้')}</span>
              </li>
              <li>
                <span>Knowledge</span>
                <span>{values.sets.length ? t`${values.sets.length} ชุด` : t('ไม่ใช้')}</span>
              </li>
            </ul>
            <h2>{t('เบอร์ที่รับสาย')}</h2>
            {numbers.length > 0 && (
              <ul>
                {numbers.map((number) => (
                  <li key={number}>{number}</li>
                ))}
              </ul>
            )}
            {!numbers.length && <p className="muted">{published ? t('ยังไม่มีเบอร์') : t('เผยแพร่ก่อน แล้วจึงเลือกเบอร์ให้ Agent นี้ได้')}</p>}
            {published && (
              <a className="crumb" href="/telephony.html">
                {t('ตั้งค่าเบอร์โทรศัพท์')}
              </a>
            )}
          </aside>
        </div>

        <div className="save-bar">
          <p className="muted" role="status">
            {isDirty ? t('มีการแก้ไขที่ยังไม่ได้บันทึก') : t('บันทึกครบแล้ว')}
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
              {t('คืนค่าเดิม')}
            </button>
          )}
          {!published && (
            <button type="button" className="button" onClick={() => save(false)}>
              {t('บันทึกแบบร่าง')}
            </button>
          )}
          <button type="submit" className="button primary" data-tour="agent-publish">
            {published ? t('บันทึก') : t('เผยแพร่')}
          </button>
        </div>
      </form>
    </>
  )
}
