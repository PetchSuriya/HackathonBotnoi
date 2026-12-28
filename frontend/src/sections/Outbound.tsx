import { useEffect, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { Campaigns } from '../components/Campaigns'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { OutboundForm } from '../components/OutboundForm'
import { ResultLabel } from '../components/ResultLabel'
import { callNext, campaignName, loadCampaigns, saveCampaigns } from '../data/campaigns'
import type { Campaign } from '../data/campaigns'
import { formatDuration } from '../data/dashboard'
import { RECENT_CALLS, maskPhone } from '../data/outbound'
import type { OutboundCall } from '../data/outbound'
import { loadNumbers } from '../data/telephony'

const TABS = [
  { id: 'single', label: 'โทรทีละสาย' },
  { id: 'campaign', label: 'แคมเปญ' },
]
const DEMO_CALL_TIME = 4000
const DEMO_CAMPAIGN_CALL_TIME = 1500

/** Mockup: ไม่ได้โทรออกจริง สายใหม่จะขึ้นว่าสำเร็จเองหลังผ่านไปครู่หนึ่ง */
export function Outbound() {
  const [tab, setTab] = useState('single')
  const [numbers, setNumbers] = useState(loadNumbers)
  const [calls, setCalls] = useState(RECENT_CALLS)
  const [campaigns, setCampaigns] = useState(loadCampaigns)

  const outboundNumbers = numbers.filter((item) => item.outbound).map((item) => item.number)
  const callerNumber = outboundNumbers[0] ?? ''
  const running = campaigns.find((item) => item.status === 'running')
  const isCalling = calls.some((call) => call.status === 'กำลังโทร')
  const busyReason = running
    ? `แคมเปญ “${campaignName(running)}” กำลังโทรอยู่ โทรพร้อมกันได้ 1 สาย`
    : isCalling
      ? 'กำลังโทรอยู่ โทรพร้อมกันได้ 1 สาย'
      : ''
  const blockedReason = callerNumber ? busyReason : 'ปิดอยู่: ยังไม่มีเบอร์สำหรับโทรออก'

  const updateCampaigns = (next: Campaign[]) => {
    setCampaigns(next)
    saveCampaigns(next)
  }

  // จำลองการโทรทีละคนแบบเร่งเวลา
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      const next = campaigns.map((item) => (item.id === running.id ? callNext(item) : item))
      setCampaigns(next)
      saveCampaigns(next)
    }, DEMO_CAMPAIGN_CALL_TIME)
    return () => clearTimeout(timer)
  }, [campaigns, running])

  // กดย้อนกลับมาจากหน้าตั้งค่าเบอร์ เบราว์เซอร์อาจแสดงหน้าเดิมที่จำไว้ จึงอ่านข้อมูลใหม่
  useEffect(() => {
    const refresh = () => {
      setNumbers(loadNumbers())
      setCampaigns(loadCampaigns())
    }
    window.addEventListener('pageshow', refresh)
    return () => window.removeEventListener('pageshow', refresh)
  }, [])

  const startCall = (phone: string, agent: string) => {
    const call: OutboundCall = {
      id: crypto.randomUUID(),
      phone: maskPhone(phone),
      agent,
      time: 'เมื่อสักครู่',
      status: 'กำลังโทร',
      seconds: 0,
    }
    setCalls([call, ...calls])
    setTimeout(() => {
      setCalls((latest) => latest.map((item) => (item.id === call.id ? { ...item, status: 'สำเร็จ', seconds: 42 } : item)))
    }, DEMO_CALL_TIME)
  }

  return (
    <AppShell page="โทรออก">
      {(notify) => (
        <>
          <p className="row muted">
            โทรออก <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <h1>โทรออก · {tab === 'single' ? 'ทีละสาย' : 'แคมเปญ'}</h1>
          <ChoiceGroup label="รูปแบบการโทรออก" options={TABS} value={tab} onChange={setTab} />

          {!callerNumber && (
            <p className="setup-warning">
              <span>
                <span aria-hidden="true">⚠</span> ต้องมีเบอร์ที่เปิดโทรออกก่อนจึงจะโทรได้
              </span>
              <a href="/telephony.html">ไปตั้งค่าเบอร์ →</a>
            </p>
          )}

          {tab === 'single' ? (
            <div className="calls-container">
              <div className="outbound">
                <OutboundForm
                  callerNumber={callerNumber}
                  blockedReason={blockedReason}
                  onCall={(phone, agent) => {
                    startCall(phone, agent)
                    notify(`${agent} กำลังโทรหา ${maskPhone(phone)} (จำลอง ไม่ได้โทรจริง)`)
                  }}
                />
                <section className="recent-calls" aria-labelledby="recent-heading">
                  <h2 id="recent-heading">สายล่าสุด</h2>
                  <ul>
                    {calls.map((call) => (
                      <li key={call.id}>
                        <strong>{call.phone}</strong>
                        {call.status === 'กำลังโทร' ? (
                          <span className="result draft">
                            <i />
                            กำลังโทร
                          </span>
                        ) : (
                          <ResultLabel result={call.status} />
                        )}
                        <span className="muted">
                          {call.agent} · {call.time}
                        </span>
                        <span className="muted">{call.status === 'กำลังโทร' ? '–' : formatDuration(call.seconds)}</span>
                      </li>
                    ))}
                  </ul>
                  <a className="crumb" href="/analysis.html">
                    ดูทุกสายใน Analysis →
                  </a>
                </section>
              </div>
            </div>
          ) : (
            <Campaigns campaigns={campaigns} outboundNumbers={outboundNumbers} busyReason={busyReason} onChange={updateCampaigns} notify={notify} />
          )}
        </>
      )}
    </AppShell>
  )
}
