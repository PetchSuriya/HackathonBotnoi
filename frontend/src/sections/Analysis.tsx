import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { CallPanel } from '../components/CallPanel'
import { ResultLabel } from '../components/ResultLabel'
import { Select } from '../components/Select'
import { RESULTS, formatTime, getCalls, searchCalls } from '../data/analysis'
import type { Call } from '../data/analysis'
import { AGENTS, ALL, RANGES, formatDuration } from '../data/dashboard'

const PAGE_SIZE = 10
const NO_FILTER = { range: RANGES[0].label, agent: ALL, result: ALL, query: '' }

/** เปิดจากหน้า Dashboard: กรองให้เหมือนกัน และเลือกสายที่กดมา */
function readLink() {
  const params = new URLSearchParams(window.location.search)
  const range = RANGES.find((item) => String(item.days) === params.get('days')) ?? RANGES[0]
  const agent = AGENTS.find((name) => name === params.get('agent')) ?? ALL
  const index = params.has('call') ? getCalls(agent, range.days).findIndex((call) => call.id === params.get('call')) : -1
  return {
    filter: { ...NO_FILTER, range: range.label, agent },
    page: Math.floor(Math.max(0, index) / PAGE_SIZE),
    selectedId: index < 0 ? '' : (params.get('call') ?? ''),
  }
}

function exportCalls(calls: Call[]) {
  const rows = [
    ['เวลา', 'ลูกค้า', 'Agent', 'ผล', 'ระยะเวลา', 'หัวข้อ'],
    ...calls.map((call) => [formatTime(call.time), call.phone, call.agent, call.result, formatDuration(call.seconds), call.topic]),
  ]
  const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n')
  // \uFEFF ทำให้ Excel อ่านภาษาไทยถูกต้อง
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'botnoi-calls.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Mockup: ใช้ข้อมูลจำลองทั้งหมด */
export function Analysis() {
  const [link] = useState(readLink)
  const [filter, setFilter] = useState(link.filter)
  const [page, setPage] = useState(link.page)
  const [selectedId, setSelectedId] = useState(link.selectedId)
  const table = useRef<HTMLDivElement>(null)
  const panelHeading = useRef<HTMLHeadingElement>(null)

  const query = useDeferredValue(filter.query)
  const days = (RANGES.find((item) => item.label === filter.range) ?? RANGES[0]).days
  const allCalls = useMemo(() => getCalls(filter.agent, days), [filter.agent, days])
  const calls = useMemo(
    () => searchCalls(allCalls, query).filter((call) => filter.result === ALL || call.result === filter.result),
    [allCalls, query, filter.result],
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
    <AppShell page="Analysis">
      <p className="row muted">
        Analysis <span className="tag">ข้อมูลจำลอง</span>
      </p>
      <h1>บทสนทนาทุกสาย พร้อมข้อมูลที่ agent สกัดได้</h1>

      <div className="filters">
        <div className="row">
          <Select label="ช่วงวันที่" options={RANGES.map((item) => item.label)} value={filter.range} onChange={(range) => updateFilter({ range })} />
          <Select label="Agent" options={[ALL, ...AGENTS]} value={filter.agent} onChange={(agent) => updateFilter({ agent })} />
          <Select label="ผล" options={[ALL, ...RESULTS]} value={filter.result} onChange={(result) => updateFilter({ result })} />
          <input
            type="search"
            aria-label="ค้นหาเบอร์หรือคำในบทสนทนา"
            placeholder="ค้นหาเบอร์ / คำพูด"
            value={filter.query}
            onChange={(event) => updateFilter({ query: event.target.value })}
          />
        </div>
        <button
          type="button"
          className="button"
          title="ส่งออกสายที่กรองไว้เป็นไฟล์ CSV"
          disabled={!calls.length}
          onClick={() => exportCalls(calls)}
        >
          ส่งออก
        </button>
      </div>

      <div className="calls-container">
        {selected ? (
          <div className="calls">
            <div ref={table}>
              <table className="data-table call-table">
                <caption>รายการสาย กดแถวเพื่อดูรายละเอียด</caption>
                <thead>
                  <tr>
                    <th scope="col">เวลา</th>
                    <th scope="col">ลูกค้า</th>
                    <th scope="col" className="wide-only">Agent</th>
                    <th scope="col">ผล</th>
                    <th scope="col" className="wide-only">ระยะเวลา</th>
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
                      <td>{call.phone}</td>
                      <td className="wide-only">{call.agent}</td>
                      <td>
                        <ResultLabel result={call.result} />
                      </td>
                      <td className="wide-only">{formatDuration(call.seconds)}</td>
                      <td className="wide-only">{call.topic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="row between pager">
                <p className="muted" role="status">
                  {(page * PAGE_SIZE + 1).toLocaleString()}–{(page * PAGE_SIZE + rows.length).toLocaleString()} จาก{' '}
                  {calls.length.toLocaleString()} สาย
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
            <CallPanel key={selected.id} call={selected} headingRef={panelHeading} />
          </div>
        ) : (
          <div className="coming-soon" role="status">
            <p>ไม่พบสายที่ตรงกับตัวกรองนี้</p>
            <button type="button" className="text-button" onClick={() => updateFilter(NO_FILTER)}>
              ล้างตัวกรอง
            </button>
          </div>
        )}
      </div>
    </AppShell>
  )
}
