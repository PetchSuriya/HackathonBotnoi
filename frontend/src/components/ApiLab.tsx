import { useEffect, useRef, useState } from 'react'
import { getPublishedAgents } from '../data/agents'
import { BASE_URL, DOCS, ENDPOINTS, LANGUAGES, SAMPLE_CALL, buildCode, buildRequest, describeStatus, sendDemoRequest } from '../data/developers'
import type { ApiKey, ApiResponse, EndpointId, LanguageId, RequestEntry } from '../data/developers'
import { ChoiceGroup } from './ChoiceGroup'
import { CodeText } from './CodeText'
import { CopyButton } from './CopyButton'
import { PlayIcon } from './Icons'
import { RobotFigure } from './MiniRobot'
import { t } from '../i18n'

const SEND_TIME = 1300

interface ApiLabProps {
  keys: ApiKey[]
  onSent: (entry: Omit<RequestEntry, 'id' | 'time'>, keyId: string) => void
  onOpenTab: (tab: 'keys' | 'log') => void
  onOpenDoc: (name: string) => void
}

/** ห้องทดลอง: เลือกคำสั่ง ใส่ค่า ดูโค้ดเปลี่ยนตาม แล้วลองส่งดูคำตอบ ไม่ได้เรียก API จริง */
export function ApiLab({ keys, onSent, onOpenTab, onOpenDoc }: ApiLabProps) {
  const [agents] = useState(getPublishedAgents)
  const [endpoint, setEndpoint] = useState<EndpointId>('call')
  const [language, setLanguage] = useState<LanguageId>('curl')
  // null = ยังไม่ได้เลือกเอง ใช้ key แรก ส่วน '' คือตั้งใจไม่ใส่ key
  const [chosenKey, setChosenKey] = useState<string | null>(null)
  const [values, setValues] = useState({ ...SAMPLE_CALL, agentId: agents[0]?.id ?? '' })
  const [sending, setSending] = useState(false)
  const [response, setResponse] = useState<ApiResponse | null>(null)
  const result = useRef<HTMLDivElement>(null)

  const request = buildRequest(endpoint, values)
  const code = buildCode(language, request)
  const keyId = chosenKey === '' ? '' : ((keys.find((key) => key.id === chosenKey) ?? keys[0])?.id ?? '')
  const hasKey = keyId !== ''

  // แก้ค่าแล้ว คำตอบเดิมไม่ตรงกับโค้ดที่เห็น จึงล้างทิ้ง
  const change = (next: Partial<typeof values>) => {
    setValues({ ...values, ...next })
    setResponse(null)
  }

  const finish = () => {
    const answer = sendDemoRequest(endpoint, values, hasKey, agents)
    setResponse(answer)
    setSending(false)
    onSent({ method: request.method, path: request.path, status: answer.status, milliseconds: answer.milliseconds }, keyId)
  }
  const finishLatest = useRef(finish)
  useEffect(() => {
    finishLatest.current = finish
  })
  useEffect(() => {
    if (!sending) return
    const timer = setTimeout(() => finishLatest.current(), SEND_TIME)
    return () => clearTimeout(timer)
  }, [sending])

  const send = () => {
    setResponse(null)
    setSending(true)
    // จอแคบคำตอบอยู่ใต้โค้ด เลื่อนลงเท่าที่จำเป็น
    result.current?.scrollIntoView({ block: 'nearest' })
  }

  const failed = response && response.status >= 400
  return (
    <>
      <section className="lab" aria-label={t('ทดลองส่ง request')}>
        <fieldset className="lab-controls" disabled={sending}>
          <legend className="visually-hidden">{t('คำสั่งและค่าที่จะส่ง')}</legend>
          <h2>{t('อยากให้ API ทำอะไร')}</h2>
          <div className="lab-endpoints" role="group" aria-label={t('คำสั่ง|api')}>
            {ENDPOINTS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === endpoint}
                onClick={() => {
                  setEndpoint(item.id)
                  setResponse(null)
                }}
              >
                <strong>{item.label}</strong>
                <code>
                  <b className={item.method}>{item.method}</b> {item.path}
                </code>
              </button>
            ))}
          </div>

          <label className="field">
            {t('ใช้ key ไหน')}
            <select
              value={keyId}
              onChange={(event) => {
                setChosenKey(event.target.value)
                setResponse(null)
              }}
            >
              {keys.map((key) => (
                <option key={key.id} value={key.id}>
                  {key.name}
                </option>
              ))}
              <option value="">{t('ไม่ใส่ key (ดูว่าเกิดอะไรขึ้น)')}</option>
            </select>
          </label>
          {!keys.length && (
            <button type="button" className="text-button" onClick={() => onOpenTab('keys')}>
              {t('ยังไม่มี key สร้างก่อน →')}
            </button>
          )}
          {endpoint === 'call' && (
            <>
              <label className="field">
                {t('Agent ที่โทร')}
                <select value={values.agentId} onChange={(event) => change({ agentId: event.target.value })}>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                {t('เบอร์ลูกค้า')}
                <input type="tel" autoComplete="off" value={values.to} onChange={(event) => change({ to: event.target.value })} />
              </label>
              <label className="field">
                {t('เลขคำสั่งซื้อ')} <span className="muted">(metadata)</span>
                <input type="text" autoComplete="off" value={values.orderId} onChange={(event) => change({ orderId: event.target.value })} />
              </label>
            </>
          )}
          {endpoint === 'result' && (
            <label className="field">
              {t('รหัสสาย')}
              <input type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} value={values.callId} onChange={(event) => change({ callId: event.target.value })} />
            </label>
          )}
        </fieldset>

        <div className="lab-code">
          <div className="code-tabs">
            <ChoiceGroup label={t('ภาษา')} options={LANGUAGES} value={language} onChange={(id) => setLanguage(id as LanguageId)} />
            <CopyButton key={`${language}${endpoint}`} text={code} subject={t('โค้ดตัวอย่าง')} />
          </div>
          <pre tabIndex={0} role="region" aria-label={t('โค้ดตัวอย่าง')}>
            <code key={`${language}${endpoint}`}>
              <CodeText code={code} />
            </code>
          </pre>
          <div className="lab-run">
            <button type="button" className="button primary" disabled={sending} onClick={send}>
              <PlayIcon />
              {sending ? t('กำลังส่ง…') : t('ลองส่ง')}
            </button>
            <p>{t('จำลองในหน้านี้ ไม่ได้โทรหรือเรียก API จริง')}</p>
          </div>
        </div>

        <div ref={result} className={`lab-result ${sending ? 'sending' : failed ? 'failed' : response ? 'done' : ''}`}>
          <p className="lab-server">
            <i aria-hidden="true" />
            {BASE_URL.replace('https://', '')}
          </p>
          <div className={`lab-robot ${sending ? 'agent' : response && !failed ? 'cheer' : ''}`} aria-hidden="true">
            <RobotFigure />
          </div>
          <div role="status">
            {response ? (
              <>
                <p className="lab-status">
                  {response.status} <span>{describeStatus(response.status).title}</span>
                </p>
                <p>{describeStatus(response.status).help}</p>
              </>
            ) : (
              <p>{sending ? t('ได้รับ request แล้ว กำลังตอบ…') : t('กด “ลองส่ง” แล้วคำตอบจาก API จะขึ้นตรงนี้')}</p>
            )}
          </div>
          {response && (
            <>
              <pre tabIndex={0} role="region" aria-label={t('คำตอบจาก API')}>
                <code>
                  <CodeText code={JSON.stringify(response.body, null, 2)} />
                </code>
              </pre>
              <button type="button" className="text-button" onClick={() => onOpenTab('log')}>
                {t('ดูใน Request Log →')}
              </button>
            </>
          )}
        </div>
      </section>

      <p className="row lab-docs">
        <span className="muted">{t('อ่านต่อ:')}</span>
        {DOCS.map((name) => (
          <button key={name} type="button" className="text-button" onClick={() => onOpenDoc(name)}>
            {name}
          </button>
        ))}
      </p>
    </>
  )
}
