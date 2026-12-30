import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { CallList } from '../components/CallList'
import { CallPanel } from '../components/CallPanel'
import { NavIcon } from '../components/Icons'
import { RobotFigure } from '../components/MiniRobot'
import { ResultTabs } from '../components/ResultTabs'
import { Select } from '../components/Select'
import { formatTime, getCalls, searchCalls } from '../data/analysis'
import type { Call } from '../data/analysis'
import { AGENTS, ALL, RANGES, formatDuration } from '../data/dashboard'
import { t } from '../i18n'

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
    [t('เวลา'), t('ลูกค้า'), 'Agent', t('ผล'), t('ระยะเวลา'), t('หัวข้อ')],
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
  const range = RANGES.find((item) => item.label === filter.range) ?? RANGES[0]
  const allCalls = useMemo(() => getCalls(filter.agent, range.days), [filter.agent, range])
  const found = useMemo(() => searchCalls(allCalls, query), [allCalls, query])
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
    <AppShell page="Analysis" width="full">
      <p className="row muted">
        Analysis <span className="tag">{t('ข้อมูลจำลอง')}</span>
      </p>
      <h1>{t('ฟังและค้นทุกสายที่ Agent คุย')}</h1>

      <div className="call-tools">
        <div className="search-field">
          <NavIcon name="search" />
          <input
            type="search"
            aria-label={t('ค้นหาเบอร์หรือคำในบทสนทนา')}
            placeholder={t('ค้นหาเบอร์ หรือคำที่พูดในสาย')}
            value={filter.query}
            onChange={(event) => updateFilter({ query: event.target.value })}
          />
        </div>
        <Select label={t('ช่วงวันที่')} options={RANGES.map((item) => item.label)} value={filter.range} onChange={(label) => updateFilter({ range: label })} />
        <Select label="Agent" options={[ALL, ...AGENTS]} value={filter.agent} onChange={(agent) => updateFilter({ agent })} />
        <button
          type="button"
          className="button export"
          title={t('ส่งออกสายที่กรองไว้เป็นไฟล์ CSV')}
          disabled={!calls.length}
          onClick={() => exportCalls(calls)}
        >
          <NavIcon name="download" />
          {t('ส่งออก')}
        </button>
      </div>

      <ResultTabs calls={found} value={filter.result} onChange={(result) => updateFilter({ result })} />

      <div className="calls-container">
        {selected ? (
          <div className="calls">
            <div ref={table} className="call-list">
              <div key={`${filter.range}${filter.agent}${filter.result}${page}`}>
                <CallList calls={rows} selected={selected} query={query} onSelect={selectCall} />
              </div>
              <div className="pager">
                <button type="button" className="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  {t('ก่อนหน้า')}
                </button>
                <p className="muted" role="status">
                  {t`${(page * PAGE_SIZE + 1).toLocaleString()}–${(page * PAGE_SIZE + rows.length).toLocaleString()} จาก ${calls.length.toLocaleString()}`}
                </p>
                <button type="button" className="button" disabled={page >= pageCount - 1} onClick={() => setPage(page + 1)}>
                  {t('ถัดไป')}
                </button>
              </div>
            </div>
            <CallPanel
              call={selected}
              query={query}
              onPrevious={goTo(selectedIndex - 1)}
              onNext={goTo(selectedIndex + 1)}
              headingRef={panelHeading}
            />
          </div>
        ) : (
          <div className="coming-soon no-calls" role="status">
            <RobotFigure />
            <p>{t('ไม่พบสายที่ตรงกับตัวกรองนี้')}</p>
            <button type="button" className="text-button" onClick={() => updateFilter(NO_FILTER)}>
              {t('ล้างตัวกรอง')}
            </button>
          </div>
        )}
      </div>
    </AppShell>
  )
}
