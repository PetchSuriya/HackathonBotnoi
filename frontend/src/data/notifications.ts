import { useEffect, useState } from 'react'
import { formatClock, getCallDetail, getCalls } from './analysis'
import { BALANCE, estimate } from './billing'
import { TODAY, campaignName, loadCampaigns } from './campaigns'
import { ALL, formatDuration } from './dashboard'
import { loadTeam } from './members'
import { ALERTS, loadProfile } from './profile'
import type { AlertId } from './profile'
import { STORE_EVENT, createStore } from './storage'

export type NoticeKind = AlertId | 'invite'

export interface Notice {
  /** เปลี่ยนเมื่อเรื่องเปลี่ยน เพื่อให้กลับมาเป็นยังไม่อ่าน */
  id: string
  kind: NoticeKind
  day: string
  /** ว่างเมื่อรู้แค่วันที่ */
  clock: string
  title: string
  detail: string
  body: string
  facts: [label: string, value: string][]
  link: { label: string; href: string }
}

const HANDOFFS_SHOWN = 3
const toDay = (time: number) => new Date(time).toISOString().slice(0, 10)
const yesterday = toDay(Date.parse(TODAY) - 86_400_000)

// ประวัติการโทรจำลองไม่เปลี่ยน คำนวณครั้งเดียวพอ
let callNotices: Notice[] | undefined
function getCallNotices(): Notice[] {
  if (callNotices) return callNotices
  const calls = getCalls(ALL, 8).filter((call) => toDay(call.time) <= TODAY)
  // สรุป 7 วันก่อนวันนี้ (จันทร์–อาทิตย์)
  const week = calls.filter((call) => toDay(call.time) < TODAY)
  const succeeded = week.filter((call) => call.result === 'สำเร็จ').length
  const seconds = week.reduce((total, call) => total + call.seconds, 0)
  callNotices = [
    ...calls
      .filter((call) => call.result === 'ส่งต่อ')
      .slice(0, HANDOFFS_SHOWN)
      .map((call): Notice => ({
        id: `handoff-${call.id}`,
        kind: 'handoff',
        day: toDay(call.time),
        clock: formatClock(call.time),
        title: `${call.customer}ขอคุยกับเจ้าหน้าที่`,
        detail: `เรื่อง${call.topic}`,
        body: getCallDetail(call).summary,
        facts: [
          ['เบอร์', call.contact],
          ['Agent ที่รับสาย', call.agent],
          ['คุยไปแล้ว', `${formatDuration(call.seconds)} นาที`],
        ],
        link: { label: 'เปิดฟังสายนี้', href: `/analysis.html?days=28&call=${call.id}` },
      })),
    {
      id: `weekly-${TODAY}`,
      kind: 'weekly',
      day: TODAY,
      clock: '08:00',
      title: 'สรุปการโทรสัปดาห์ที่แล้ว',
      detail: `โทร ${week.length.toLocaleString()} สาย สำเร็จ ${succeeded.toLocaleString()} สาย`,
      body: 'ภาพรวมของทุก Agent ตั้งแต่วันจันทร์ถึงวันอาทิตย์ที่ผ่านมา',
      facts: [
        ['ทั้งหมด', `${week.length.toLocaleString()} สาย`],
        ['สำเร็จ', `${Math.round((succeeded / week.length) * 100)}%`],
        ['เวลาคุยรวม', `${Math.round(seconds / 60).toLocaleString()} นาที`],
      ],
      link: { label: 'ดู Dashboard', href: '/dashboard.html' },
    },
  ]
  return callNotices
}

/** สร้างจากข้อมูลของหน้าอื่น จะได้ตรงกันเสมอ และแสดงเฉพาะเรื่องที่เปิดเตือนในระบบไว้ */
export function getNotices(): Notice[] {
  const { alerts } = loadProfile()
  const { minutes, calls } = estimate(BALANCE.total)
  const notices: Notice[] = [
    {
      id: `credit-${BALANCE.total}`,
      kind: 'credit',
      day: TODAY,
      clock: '20:00',
      title: `เครดิตเหลือ ${BALANCE.total.toLocaleString()}`,
      detail: `โทรได้อีกราว ${minutes} นาที`,
      body: 'ถ้าเครดิตหมด Agent จะโทรออกและรับสายต่อไม่ได้ เติมไว้ก่อนจะได้ไม่สะดุด',
      facts: [
        ['เครดิตที่เหลือ', BALANCE.total.toLocaleString()],
        ['โทรได้อีกราว', `${minutes} นาที`],
        ['คิดเป็น', `${calls} สาย`],
      ],
      link: { label: 'เติมเครดิต', href: '/billing.html' },
    },
    ...getCallNotices(),
    ...loadCampaigns()
      .filter((campaign) => campaign.status === 'done')
      .map((campaign): Notice => ({
        id: `campaign-${campaign.id}`,
        kind: 'campaign',
        day: campaign.start === 'date' && campaign.date ? campaign.date : TODAY,
        clock: '',
        title: 'แคมเปญโทรครบแล้ว',
        detail: campaignName(campaign),
        body: `“${campaignName(campaign)}” โทรครบทุกคนแล้ว มีคนรับสาย ${campaign.answered} จาก ${campaign.called} คน`,
        facts: [
          ['โทรไป', `${campaign.called} คน`],
          ['รับสาย', `${campaign.answered} คน`],
          ['ไม่รับ', `${campaign.called - campaign.answered} คน`],
        ],
        link: { label: 'ดูแคมเปญ', href: '/outbound.html#campaigns' },
      })),
    ...loadTeam()
      .members.filter((member) => member.status === 'รอตอบรับ')
      .map(({ email, role, invited = TODAY }): Notice => ({
        id: `invite-${email}`,
        kind: 'invite',
        day: invited,
        clock: '',
        title: 'คำเชิญยังไม่ถูกตอบรับ',
        detail: email,
        body: 'คนที่เชิญไว้ยังไม่ได้กดตอบรับ ที่นั่งนี้ถูกจองไว้จนกว่าจะตอบรับหรือยกเลิกคำเชิญ',
        facts: [
          ['อีเมล', email],
          ['บทบาท', role],
        ],
        link: { label: 'ดูทีม', href: '/members.html' },
      })),
  ]
  return notices
    .filter(({ kind }) => kind === 'invite' || alerts[kind].app)
    .sort((a, b) => b.day.localeCompare(a.day) || b.clock.localeCompare(a.clock))
}

/** เรื่องที่ปิดเตือนในระบบไว้ */
export const getMutedAlerts = () => {
  const { alerts } = loadProfile()
  return ALERTS.filter(({ id }) => !alerts[id].app).map(({ label }) => label)
}

export function formatNoticeDay(day: string) {
  if (day === TODAY) return 'วันนี้'
  if (day === yesterday) return 'เมื่อวาน'
  return new Date(day).toLocaleDateString('th-TH', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'short' })
}

/** id ของเรื่องที่อ่านแล้ว */
export const { load: loadRead, save: saveRead } = createStore<string[]>('botnoi-demo-read', ['campaign-confirm'])

const countUnread = () => {
  const read = loadRead()
  return getNotices().filter(({ id }) => !read.includes(id)).length
}

/** จำนวนที่ยังไม่อ่าน เปลี่ยนตามทันทีเมื่อหน้าใดบันทึกข้อมูล */
export function useUnreadCount() {
  const [count, setCount] = useState(countUnread)
  useEffect(() => {
    const update = () => setCount(countUnread())
    window.addEventListener(STORE_EVENT, update)
    return () => window.removeEventListener(STORE_EVENT, update)
  }, [])
  return count
}
