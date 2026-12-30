import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { CallList } from '../components/CallList'
import { CallPanel } from '../components/CallPanel'
import { NavIcon } from '../components/Icons'
import { RobotFigure } from '../components/MiniRobot'
import { ResultTabs } from '../components/ResultTabs'
import { Select } from '../components/Select'
import type { Mode } from '../components/Sidebar'
import { formatTime, voiceAnalysis } from '../data/analysis'
import type { Call } from '../data/analysis'
import { chatAnalysis } from '../data/chatAnalysis'
import { CHAT_AGENTS } from '../data/chatChannels'
import { CHAT_SOURCES } from '../data/chatDashboard'
import { AGENTS, ALL, RANGES, formatDuration } from '../data/dashboard'

const PAGE_SIZE = 10
const NO_FILTER = { range: RANGES[0].label, agent: ALL, result: ALL, source: ALL, query: '' }

const CONTENT = {
  voice: { ...voiceAnalysis, agents: AGENTS, unit: 'สาย', title: 'ฟังและค้นทุกสายที่ Agent คุย', search: 'ค้นหาเบอร์ หรือคำที่พูดในสาย', results: 'กรองตามผลการโทร' },
  chat: { ...chatAnalysis, agents: CHAT_AGENTS, unit: 'แชท', title: 'อ่านและค้นทุกแชทที่ Agent ตอบ', search: 'ค้นหาชื่อ หรือคำในแชท', results: 'กรองตามผลของแชท' },
}

/** เปิดจากหน้า Dashboard: กรองให้เหมือนกัน และเลือกสายที่กดมา */
function readLink(mode: Mode) {
  const { getCalls, agents } = CONTENT[mode]
  const params = new URLSearchParams(window.location.search)
  const range = RANGES.find((item) => String(item.days) === params.get('days')) ?? RANGES[0]
  const agent = agents.find((name) => name === params.get('agent')) ?? ALL
  const index = params.has('call') ? getCalls(agent, range.days).findIndex((call) => call.id === params.get('call')) : -1
  return {
    filter: { ...NO_FILTER, range: range.label, agent },
    page: Math.floor(Math.max(0, index) / PAGE_SIZE),
    selectedId: index < 0 ? '' : (params.get('call') ?? ''),
  }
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
  const { getCalls, getCallDetail, searchCalls, agents, unit, title, search, results } = CONTENT[mode]
  const [link] = useState(() => readLink(mode))
  const [filter, setFilter] = useState(link.filter)
  const [page, setPage] = useState(link.page)
  const [selectedId, setSelectedId] = useState(link.selectedId)
  const table = useRef<HTMLDivElement>(null)
  const panelHeading = useRef<HTMLHeadingElement>(null)

  const query = useDeferredValue(filter.query)
  const range = RANGES.find((item) => item.label === filter.range) ?? RANGES[0]
  const allCalls = useMemo(
    () => getCalls(filter.agent, range.days).filter((call) => filter.source === ALL || call.source === filter.source),
    [getCalls, filter.agent, filter.source, range],
  )
  const found = useMemo(() => searchCalls(allCalls, query), [searchCalls, allCalls, query])
  const calls = useMemo(
    () => (filter.result === ALL ? found : found.filter((call) => call.result === filter.result)),
    [found, filter.result],
  )

  const pageCount = Math.max(1, Math.ceil(calls.length / PAGE_SIZE))
  const rows = calls.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const selected = rows.find((call) => call.id === selectedId) ?? rows[0]
  const selectedIndex = calls.indexOf(selected)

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

  /** ไปสายที่ index ของรายการที่กรองไว้ เปลี่ยนหน้าให้ถ้าจำเป็น */
  const goTo = (index: number) => {
    if (!calls[index]) return undefined
    return () => {
      setPage(Math.floor(index / PAGE_SIZE))
      setSelectedId(calls[index].id)
    }
  }

  return (
    <AppShell mode={mode} page="Analysis" width="full">
      <p className="row muted">
        Analysis <span className="tag">ข้อมูลจำลอง</span>
      </p>
      <h1>{title}</h1>

      <div className="call-tools">
        <div className="search-field">
          <NavIcon name="search" />
          <input
            type="search"
            aria-label={search}
            placeholder={search}
            value={filter.query}
            onChange={(event) => updateFilter({ query: event.target.value })}
          />
        </div>
        <Select label="ช่วงวันที่" options={RANGES.map((item) => item.label)} value={filter.range} onChange={(label) => updateFilter({ range: label })} />
        <Select label="Agent" options={[ALL, ...agents]} value={filter.agent} onChange={(agent) => updateFilter({ agent })} />
        {mode === 'chat' && (
          <Select label="ช่องทาง" options={[ALL, ...CHAT_SOURCES]} value={filter.source} onChange={(source) => updateFilter({ source })} />
        )}
        <button
          type="button"
          className="button export"
          title={`ส่งออก${unit}ที่กรองไว้เป็นไฟล์ CSV`}
          disabled={!calls.length}
          onClick={() => exportCalls(calls, mode)}
        >
          <NavIcon name="download" />
          ส่งออก
        </button>
      </div>

      <ResultTabs label={results} calls={found} value={filter.result} onChange={(result) => updateFilter({ result })} />

      <div className="calls-container">
        {selected ? (
          <div className="calls">
            <div ref={table} className="call-list">
              <div key={`${filter.range}${filter.agent}${filter.result}${filter.source}${page}`}>
                <CallList mode={mode} calls={rows} selected={selected} query={query} onSelect={selectCall} />
              </div>
              <div className="pager">
                <button type="button" className="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  ก่อนหน้า
                </button>
                <p className="muted" role="status">
                  {(page * PAGE_SIZE + 1).toLocaleString()}–{(page * PAGE_SIZE + rows.length).toLocaleString()} จาก{' '}
                  {calls.length.toLocaleString()}
                </p>
                <button type="button" className="button" disabled={page >= pageCount - 1} onClick={() => setPage(page + 1)}>
                  ถัดไป
                </button>
              </div>
            </div>
            <CallPanel
              mode={mode}
              call={selected}
              detail={getCallDetail(selected)}
              query={query}
              onPrevious={goTo(selectedIndex - 1)}
              onNext={goTo(selectedIndex + 1)}
              headingRef={panelHeading}
            />
          </div>
        ) : (
          <div className="coming-soon no-calls" role="status">
            <RobotFigure />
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
