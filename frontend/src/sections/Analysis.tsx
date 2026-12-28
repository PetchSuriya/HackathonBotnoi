import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { CallPanel } from '../components/CallPanel'
import { ResultLabel } from '../components/ResultLabel'
import { Select } from '../components/Select'
import type { Mode } from '../components/Sidebar'
import { RESULTS, formatTime, voiceAnalysis } from '../data/analysis'
import type { Call } from '../data/analysis'
import { chatAnalysis } from '../data/chatAnalysis'
import { CHAT_AGENTS } from '../data/chatChannels'
import { CHAT_SOURCES } from '../data/chatDashboard'
import { AGENTS, ALL, RANGES, formatDuration } from '../data/dashboard'

const PAGE_SIZE = 10
const NO_FILTER = { range: RANGES[0].label, agent: ALL, result: ALL, source: ALL, query: '' }

const CONTENT = {
  voice: { ...voiceAnalysis, agents: AGENTS, unit: 'สาย', search: 'เบอร์' },
  chat: { ...chatAnalysis, agents: CHAT_AGENTS, unit: 'แชท', search: 'ชื่อ' },
}

function exportCalls(calls: Call[], mode: Mode) {
  const isChat = mode === 'chat'
  const rows = [
    ['เวลา', 'ลูกค้า', 'Agent', 'ผล', isChat ? 'ช่องทาง' : 'ระยะเวลา', 'หัวข้อ'],
    ...calls.map((call) => [formatTime(call.time), call.contact, call.agent, call.result, isChat ? call.source : formatDuration(call.seconds), call.topic]),
  ]
  const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n')
  // \uFEFF ทำให้ Excel อ่านภาษาไทยถูกต้อง
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = isChat ? 'botnoi-chats.csv' : 'botnoi-calls.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Mockup: ใช้ข้อมูลจำลองทั้งหมด */
export function Analysis({ mode = 'voice' }: { mode?: Mode }) {
  const { getCalls, getCallDetail, searchCalls, agents, unit, search } = CONTENT[mode]
  const isChat = mode === 'chat'
  const [filter, setFilter] = useState(NO_FILTER)
  const [page, setPage] = useState(0)
  const [selectedId, setSelectedId] = useState('')
  const table = useRef<HTMLDivElement>(null)
  const panelHeading = useRef<HTMLHeadingElement>(null)

  const query = useDeferredValue(filter.query)
  const days = (RANGES.find((item) => item.label === filter.range) ?? RANGES[0]).days
  const allCalls = useMemo(() => getCalls(filter.agent, days), [getCalls, filter.agent, days])
  const calls = useMemo(
    () => searchCalls(allCalls, query).filter(
        (call) => (filter.result === ALL || call.result === filter.result) && (filter.source === ALL || call.source === filter.source),
      ),
    [searchCalls, allCalls, query, filter.result, filter.source],
  )

  const pageCount = Math.max(1, Math.ceil(calls.length / PAGE_SIZE))
  const rows = calls.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const selected = rows.find((call) => call.id === selectedId) ?? rows[0]

  const updateFilter = (change: Partial<typeof NO_FILTER>) => {
    setFilter({ ...filter, ...change })
    setPage(0)
  }

  const selectCall = (id: string) => {
    setSelectedId(id)
    // จอเล็กแผงรายละเอียดอยู่ใต้ตาราง จึงเลื่อนไปให้เห็น
    requestAnimationFrame(() => {
      const heading = panelHeading.current
      if (!heading || !table.current) return
      if (heading.getBoundingClientRect().top < table.current.getBoundingClientRect().bottom) return
      heading.focus({ preventScroll: true })
      heading.scrollIntoView({ block: 'start' })
    })
  }

  return (
    <AppShell mode={mode} page="Analysis">
      <p className="row muted">
        Analysis <span className="tag">ข้อมูลจำลอง</span>
      </p>
      <h1>บทสนทนาทุก{unit} พร้อมข้อมูลที่ agent สกัดได้</h1>

      <div className="filters">
        <div className="row">
          <Select label="ช่วงวันที่" options={RANGES.map((item) => item.label)} value={filter.range} onChange={(range) => updateFilter({ range })} />
          <Select label="Agent" options={[ALL, ...agents]} value={filter.agent} onChange={(agent) => updateFilter({ agent })} />
          <Select label="ผล" options={[ALL, ...RESULTS]} value={filter.result} onChange={(result) => updateFilter({ result })} />
          {isChat && (
            <Select label="ช่องทาง" options={[ALL, ...CHAT_SOURCES]} value={filter.source} onChange={(source) => updateFilter({ source })} />
          )}
          <input
            type="search"
            aria-label={`ค้นหา${search}หรือคำในบทสนทนา`}
            placeholder={`ค้นหา${search} / คำพูด`}
            value={filter.query}
            onChange={(event) => updateFilter({ query: event.target.value })}
          />
        </div>
        <button
          type="button"
          className="button"
          title={`ส่งออก${unit}ที่กรองไว้เป็นไฟล์ CSV`}
          disabled={!calls.length}
          onClick={() => exportCalls(calls, mode)}
        >
          ส่งออก
        </button>
      </div>

      <div className="calls-container">
        {selected ? (
          <div className="calls">
            <div ref={table}>
              <table className="data-table call-table">
                <caption>รายการ{unit} กดแถวเพื่อดูรายละเอียด</caption>
                <thead>
                  <tr>
                    <th scope="col">เวลา</th>
                    <th scope="col">ลูกค้า</th>
                    <th scope="col" className="wide-only">Agent</th>
                    <th scope="col">ผล</th>
                    <th scope="col" className="wide-only">{isChat ? 'ช่องทาง' : 'ระยะเวลา'}</th>
                    <th scope="col" className="wide-only">หัวข้อ</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((call) => (
                    <tr key={call.id} className={call === selected ? 'selected' : undefined} onClick={() => selectCall(call.id)}>
                      <td>
                        <button type="button" aria-pressed={call === selected}>
                          {formatTime(call.time)}
                        </button>
                      </td>
                      <td>{call.contact}</td>
                      <td className="wide-only">{call.agent}</td>
                      <td>
                        <ResultLabel result={call.result} />
                      </td>
                      <td className="wide-only">{isChat ? call.source : formatDuration(call.seconds)}</td>
                      <td className="wide-only">{call.topic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="row between pager">
                <p className="muted" role="status">
                  {(page * PAGE_SIZE + 1).toLocaleString()}–{(page * PAGE_SIZE + rows.length).toLocaleString()} จาก{' '}
                  {calls.length.toLocaleString()} {unit}
                </p>
                <div className="row">
                  <button type="button" className="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
                    ก่อนหน้า
                  </button>
                  <button type="button" className="button" disabled={page >= pageCount - 1} onClick={() => setPage(page + 1)}>
                    ถัดไป
                  </button>
                </div>
              </div>
            </div>
            <CallPanel key={selected.id} mode={mode} call={selected} detail={getCallDetail(selected)} headingRef={panelHeading} />
          </div>
        ) : (
          <div className="coming-soon" role="status">
            <p>ไม่พบ{unit}ที่ตรงกับตัวกรองนี้</p>
            <button type="button" className="text-button" onClick={() => updateFilter(NO_FILTER)}>
              ล้างตัวกรอง
            </button>
          </div>
        )}
      </div>
    </AppShell>
  )
}
