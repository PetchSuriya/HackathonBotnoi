import { useState } from 'react'
import { ApiKeys } from '../components/ApiKeys'
import { ApiLab } from '../components/ApiLab'
import { AppShell } from '../components/AppShell'
import { RequestLog } from '../components/RequestLog'
import { INITIAL_KEYS, REQUESTS } from '../data/developers'
import { t } from '../i18n'

type Tab = 'keys' | 'lab' | 'log'

/** Mockup: key และ log เป็นข้อมูลจำลอง รีเฟรชแล้วกลับเป็นค่าเดิม */
export function AccountDevelopers() {
  const [tab, setTab] = useState<Tab>('lab')
  const [keys, setKeys] = useState(INITIAL_KEYS)
  const [requests, setRequests] = useState(REQUESTS)

  const steps: { id: Tab; title: string; detail: string }[] = [
    { id: 'keys', title: t('มี API key'), detail: keys.length ? t`มีแล้ว ${keys.length} key` : t('ยังไม่มี สร้างก่อน') },
    { id: 'lab', title: t('ลองส่ง request'), detail: t('ปรับค่าแล้วกดส่งได้เลย') },
    { id: 'log', title: t('เช็กผลใน Request Log'), detail: t`ผิดพลาด ${requests.filter((item) => item.status >= 400).length} จาก ${requests.length}` },
  ]

  return (
    <AppShell page="Developers" width="fluid">
      {(notify) => (
        <>
          <p className="row muted">
            Developers <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="page-head">
            <h1>{t('ห้องทดลอง API')}</h1>
            <p className="muted">{t('เชื่อมระบบของคุณกับ BOTNOI ลองส่งคำสั่งจากหน้านี้ก่อน แล้วค่อยคัดลอกโค้ดไปใช้')}</p>
          </div>

          <div className="dev-flow" role="group" aria-label={t('ส่วนของ Developers')}>
            {steps.map((step, index) => (
              <button key={step.id} type="button" aria-pressed={step.id === tab} onClick={() => setTab(step.id)}>
                <b aria-hidden="true">{index + 1}</b>
                <span>
                  <strong>{step.title}</strong>
                  <span>{step.detail}</span>
                </span>
              </button>
            ))}
          </div>

          {/* ซ่อนแทนการถอดออก ค่าที่ลองปรับไว้จะได้ไม่หายเมื่อไปดู log แล้วกลับมา */}
          <div className="calls-container account-content" hidden={tab !== 'lab'}>
            <ApiLab
              keys={keys}
              onSent={(entry, keyId) => {
                setRequests((current) => [{ ...entry, id: current.length + 1, time: t('เมื่อสักครู่') }, ...current])
                setKeys((current) => current.map((key) => (key.id === keyId ? { ...key, lastUsed: t('เมื่อสักครู่') } : key)))
              }}
              onOpenTab={setTab}
              onOpenDoc={(name) => notify(t`เอกสาร ${name} ยังไม่เปิดใช้งานในตัวอย่างนี้`)}
            />
          </div>
          {tab !== 'lab' && (
            <div className="calls-container account-content">
              {tab === 'keys' && <ApiKeys keys={keys} onChange={setKeys} notify={notify} />}
              {tab === 'log' && <RequestLog requests={requests} onTry={() => setTab('lab')} />}
            </div>
          )}
        </>
      )}
    </AppShell>
  )
}
