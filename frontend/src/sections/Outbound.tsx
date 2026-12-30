import { useEffect, useEffectEvent, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { Campaigns } from '../components/Campaigns'
import { NavIcon } from '../components/Icons'
import { OutboundForm } from '../components/OutboundForm'
import { ResultLabel } from '../components/ResultLabel'
import { callNext, campaignName, loadCampaigns, saveCampaigns } from '../data/campaigns'
import type { Campaign } from '../data/campaigns'
import { formatDuration } from '../data/dashboard'
import { markStep } from '../data/guide'
import { RECENT_CALLS, RING_SECONDS, TALK_SECONDS, maskPhone } from '../data/outbound'
import type { LiveCall } from '../data/outbound'
import { loadNumbers } from '../data/telephony'
import { t } from '../i18n'

const TABS = [
  { id: 'single', label: t('โทรทีละสาย'), detail: t('กดเบอร์แล้วโทรหาคนเดียวได้เลย'), icon: 'phone' },
  { id: 'campaign', label: t('แคมเปญ'), detail: t('ใส่รายชื่อ แล้วโทรหาหลายคนตามเวลาที่ตั้ง'), icon: 'calendar' },
] as const
const DEMO_CAMPAIGN_CALL_TIME = 1500

/** Mockup: ไม่ได้โทรออกจริง สายใหม่จะขึ้นว่าสำเร็จเองหลังผ่านไปครู่หนึ่ง */
export function Outbound() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>(window.location.hash === '#campaigns' ? 'campaign' : 'single')
  const [numbers, setNumbers] = useState(loadNumbers)
  const [calls, setCalls] = useState(RECENT_CALLS)
  const [live, setLive] = useState<LiveCall | null>(null)
  const [campaigns, setCampaigns] = useState(loadCampaigns)

  const outboundNumbers = numbers.filter((item) => item.outbound).map((item) => item.number)
  const callerNumber = outboundNumbers[0] ?? ''
  const running = campaigns.find((item) => item.status === 'running')
  const isCalling = Boolean(live && !live.result)
  const busyReason = running
    ? t`แคมเปญ “${campaignName(running)}” กำลังโทรอยู่ โทรพร้อมกันได้ 1 สาย`
    : isCalling
      ? t('กำลังโทรอยู่ โทรพร้อมกันได้ 1 สาย')
      : ''
  const blockedReason = callerNumber ? busyReason : t('ปิดอยู่: ยังไม่มีเบอร์สำหรับโทรออก')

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

  const endCall = (call: LiveCall, result: NonNullable<LiveCall['result']>) => {
    const seconds = Math.max(0, call.seconds)
    setLive({ ...call, seconds, result })
    markStep('call')
    setCalls((latest) => [{ id: call.id, phone: call.phone, agent: call.agent, time: t('เมื่อสักครู่'), status: result, seconds }, ...latest])
  }

  // จำลองสายเดี่ยว นับทีละวินาที
  const tick = useEffectEvent(() => {
    if (!live) return
    const next = { ...live, seconds: live.seconds + 1 }
    if (next.seconds >= TALK_SECONDS) endCall(next, t('สำเร็จ'))
    else setLive(next)
  })
  useEffect(() => {
    if (!isCalling) return
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [isCalling])

  // กดย้อนกลับมาจากหน้าตั้งค่าเบอร์ เบราว์เซอร์อาจแสดงหน้าเดิมที่จำไว้ จึงอ่านข้อมูลใหม่
  useEffect(() => {
    const refresh = () => {
      setNumbers(loadNumbers())
      setCampaigns(loadCampaigns())
    }
    window.addEventListener('pageshow', refresh)
    return () => window.removeEventListener('pageshow', refresh)
  }, [])

  const startCall = (phone: string, agent: string) =>
    setLive({ id: crypto.randomUUID(), phone: maskPhone(phone), agent, seconds: -RING_SECONDS })

  return (
    <AppShell page={t('โทรออก')} width="wide">
      {(notify) => (
        <>
          <p className="row muted">
            {t('โทรออก')} <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="page-head">
            <h1>{t('ให้ Agent โทรหาลูกค้า')}</h1>
            <p className="muted">{t('ตัวอย่างนี้จำลองการโทร ไม่ได้โทรออกจริง')}</p>
          </div>
          <div className="dial-modes" role="group" aria-label={t('รูปแบบการโทรออก')}>
            {TABS.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === tab} onClick={() => setTab(item.id)}>
                <NavIcon name={item.icon} />
                <span>
                  <strong>{item.label}</strong>
                  <span>{item.detail}</span>
                </span>
              </button>
            ))}
          </div>

          {!callerNumber && (
            <p className="setup-warning">
              <span>
                <span aria-hidden="true">⚠</span> {t('ต้องมีเบอร์ที่เปิดโทรออกก่อนจึงจะโทรได้')}
              </span>
              <a href="/telephony.html">{t('ไปตั้งค่าเบอร์ →')}</a>
            </p>
          )}

          {/* ซ่อนแทนการถอดออก สิ่งที่กรอกไว้จะได้ไม่หายเมื่อสลับไปดูแคมเปญ */}
          <div className="calls-container" hidden={tab !== 'single'}>
            <div className="dial-desk">
              <OutboundForm
                callerNumber={callerNumber}
                blockedReason={blockedReason}
                live={live}
                onCall={startCall}
                onHangUp={() => live && endCall(live, t('ไม่สำเร็จ'))}
                onClose={() => setLive(null)}
              />
              <section className="recent-calls" aria-labelledby="recent-heading">
                <h2 id="recent-heading">{t('สายล่าสุด')}</h2>
                <ul>
                  {calls.map((call) => (
                    <li key={call.id}>
                      <strong>{call.phone}</strong>
                      <ResultLabel result={call.status} />
                      <span className="muted">
                        {call.agent} · {call.time}
                      </span>
                      <span className="muted">{formatDuration(call.seconds)}</span>
                    </li>
                  ))}
                </ul>
                <a className="crumb" href="/analysis.html">
                  {t('ดูทุกสายใน Analysis →')}
                </a>
              </section>
            </div>
          </div>
          {tab === 'campaign' && (
            <Campaigns campaigns={campaigns} outboundNumbers={outboundNumbers} busyReason={busyReason} onChange={updateCampaigns} notify={notify} />
          )}
        </>
      )}
    </AppShell>
  )
}
