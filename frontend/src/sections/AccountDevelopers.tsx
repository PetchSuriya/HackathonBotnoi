import { useState } from 'react'
import { AccountNav } from '../components/AccountNav'
import { ApiKeys } from '../components/ApiKeys'
import { AppShell } from '../components/AppShell'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { DeveloperOverview } from '../components/DeveloperOverview'
import { RequestLog } from '../components/RequestLog'
import { INITIAL_KEYS } from '../data/developers'

const TABS = [
  { id: 'overview', label: 'ภาพรวม' },
  { id: 'keys', label: 'API Keys' },
  { id: 'log', label: 'Request Log' },
]

/** Mockup: key และ log เป็นข้อมูลจำลอง รีเฟรชแล้วกลับเป็นค่าเดิม */
export function AccountDevelopers() {
  const [tab, setTab] = useState('overview')
  const [keys, setKeys] = useState(INITIAL_KEYS)

  return (
    <AppShell page="บัญชี">
      {(notify) => (
        <>
          <p className="row muted">
            บัญชี <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <h1>บัญชี · Developers</h1>

          <div className="calls-container">
            <div className="account">
              <AccountNav current="Developers" notify={notify} />

              <div className="account-content">
                <ChoiceGroup label="ส่วนของ Developers" options={TABS} value={tab} onChange={setTab} />
                {tab === 'overview' && (
                  <DeveloperOverview
                    onOpenTab={setTab}
                    onOpenDoc={(name) => notify(`เอกสาร ${name} ยังไม่เปิดใช้งานในตัวอย่างนี้`)}
                  />
                )}
                {tab === 'keys' && <ApiKeys keys={keys} onChange={setKeys} />}
                {tab === 'log' && <RequestLog />}
              </div>
            </div>
          </div>
        </>
      )}
    </AppShell>
  )
}
