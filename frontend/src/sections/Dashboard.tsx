import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AreaChart } from '../components/AreaChart'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { NavIcon } from '../components/Icons'
import { Select } from '../components/Select'
import { ShareCard } from '../components/ShareCard'
import { Sidebar } from '../components/Sidebar'
import { AGENTS, ALL, CREDIT_LEFT, METRICS, RANGES, SOURCES, getSeries, summarize } from '../data/dashboard'
import type { Granularity, Metric } from '../data/dashboard'

const GRANULARITIES: { id: Granularity; label: string }[] = [
  { id: 'hour', label: 'ชม.' },
  { id: 'day', label: 'วัน' },
  { id: 'week', label: 'สัปดาห์' },
  { id: 'month', label: 'เดือน' },
]
const BAHT_PER_MINUTE = 1.5

const formatDuration = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

function getHeadline(rate: number, change: number) {
  if (change > 0) return `สายช่วงนี้ไปได้ดี — สำเร็จ ${rate}% สูงกว่าช่วงก่อน`
  if (change < 0) return `สายช่วงนี้ควรดูเพิ่ม — สำเร็จ ${rate}% ต่ำกว่าช่วงก่อน`
  return `สายช่วงนี้ทรงตัว — สำเร็จ ${rate}% เท่ากับช่วงก่อน`
}

function Delta({ value, unit }: { value: number; unit: string }) {
  if (value === 0) return <p className="muted">เท่ากับช่วงก่อน</p>
  return (
    <p className="muted">
      <span aria-hidden="true">{value > 0 ? '▲' : '▼'}</span> {value > 0 ? 'เพิ่มขึ้น' : 'ลดลง'} {Math.abs(value)}
      {unit}
    </p>
  )
}

/** Mockup: ใช้ข้อมูลจำลองทั้งหมด เมนูอื่นยังไม่มีหน้าปลายทาง */
export function Dashboard() {
  const [rangeLabel, setRangeLabel] = useState(RANGES[0].label)
  const [agent, setAgent] = useState(ALL)
  const [source, setSource] = useState(ALL)
  const [preferredGranularity, setPreferredGranularity] = useState<Granularity>('day')
  const [metric, setMetric] = useState<Metric>('total')
  const [notice, setNotice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  // ปิดเมนูแล้วคืนโฟกัสให้ปุ่มที่ใช้เปิด
  useEffect(() => {
    if (!menuOpen) return
    const button = menuButton.current
    return () => button?.focus()
  }, [menuOpen])

  const range = RANGES.find((item) => item.label === rangeLabel) ?? RANGES[0]
  const granularity = range.granularities.includes(preferredGranularity) ? preferredGranularity : range.granularities[0]

  const { current, previous } = useMemo(() => {
    const filter = { agent, source }
    return { current: summarize(filter, range.days), previous: summarize(filter, range.days, 1) }
  }, [agent, source, range])
  const points = useMemo(
    () => getSeries({ agent, source }, range.days, granularity),
    [agent, source, range, granularity],
  )

  const rate = Math.round((current.success / current.total) * 100)
  const rateChange = rate - Math.round((previous.success / previous.total) * 100)
  const duration = Math.round(current.seconds / current.total)
  const percentChange = (now: number, before: number) => Math.round((now / before - 1) * 100)
  const showNotice = (feature: string) => setNotice(`${feature}ยังไม่เปิดใช้งานในตัวอย่างนี้`)

  return (
    <div className="dashboard">
      <Sidebar open={menuOpen} onClose={closeMenu} onNotice={showNotice} />

      <div className="dashboard-body" inert={menuOpen}>
        <header className="mobile-bar">
          <button
            ref={menuButton}
            type="button"
            className="side-toggle"
            aria-label="เปิดเมนู"
            aria-expanded={menuOpen}
            aria-controls="sidebar"
            onClick={() => setMenuOpen(true)}
          >
            <NavIcon name="menu" />
          </button>
          <a className="logo" href="/">
            BOTNOI
          </a>
        </header>

        <main className="container">
          <p className="row muted">
            Dashboard <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <h1>{getHeadline(rate, rateChange)}</h1>

          <div className="filters">
            <div className="row">
              <Select label="ช่วงเวลา" options={RANGES.map((item) => item.label)} value={range.label} onChange={setRangeLabel} />
              <Select label="Agent" options={[ALL, ...AGENTS]} value={agent} onChange={setAgent} />
              <Select label="แหล่งสาย" options={[ALL, ...SOURCES]} value={source} onChange={setSource} />
            </div>
            <div className="segmented">
              <ChoiceGroup
                label="ความละเอียดของกราฟ"
                options={GRANULARITIES.map((item) => ({ ...item, disabled: !range.granularities.includes(item.id) }))}
                value={granularity}
                onChange={(id) => setPreferredGranularity(id as Granularity)}
              />
            </div>
          </div>

          <section className="kpis" aria-label="ตัวเลขสำคัญ">
            <div>
              <h2>สายทั้งหมด</h2>
              <p className="kpi">{current.total.toLocaleString()}</p>
              <Delta value={percentChange(current.total, previous.total)} unit="%" />
            </div>
            <div>
              <h2>เวลาคุยเฉลี่ย</h2>
              <p className="kpi">{formatDuration(duration)}</p>
              <Delta value={percentChange(duration, previous.seconds / previous.total)} unit="%" />
            </div>
            <div>
              <h2>สำเร็จ</h2>
              <p className="kpi">{rate}%</p>
              <Delta value={rateChange} unit=" จุด" />
            </div>
            <div>
              <h2>ค่าใช้จ่าย</h2>
              <p className="kpi">฿{Math.round((current.seconds / 60) * BAHT_PER_MINUTE).toLocaleString()}</p>
              <p className="muted">เครดิตเหลือ {CREDIT_LEFT.toLocaleString()}</p>
            </div>
          </section>

          <section className="chart-card">
            <div className="row between">
              <h2>จำนวนสายตามเวลา</h2>
              <ChoiceGroup label="ประเภทสาย" options={METRICS} value={metric} onChange={(id) => setMetric(id as Metric)} />
            </div>
            <AreaChart label="กราฟจำนวนสายตามเวลา" points={points} metric={metric} />
            <details>
              <summary>ดูเป็นตาราง</summary>
              <div className="table-scroll" tabIndex={0} role="region" aria-label="ตารางจำนวนสายตามเวลา">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">เวลา</th>
                      {METRICS.map((item) => (
                        <th key={item.id} scope="col">
                          {item.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {points.map((point) => (
                      <tr key={point.label}>
                        <th scope="row">{point.label}</th>
                        {METRICS.map((item) => (
                          <td key={item.id}>{point[item.id].toLocaleString()}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>

          <section className="shares" aria-label="สัดส่วนสาย">
            <ShareCard
              title="แหล่งสาย"
              parts={[
                { label: SOURCES[0], value: current.bySource[0], color: 'success' },
                { label: SOURCES[1], value: current.bySource[1], color: 'second' },
              ]}
            />
            <ShareCard
              title="ผลการโทร"
              parts={[
                { label: 'สำเร็จ', value: current.success, color: 'success' },
                { label: 'ไม่สำเร็จ', value: current.failed, color: 'failed' },
              ]}
            />
            <ShareCard
              title="การวิเคราะห์"
              parts={[
                { label: 'เสร็จ', value: current.analysis.done, color: 'success' },
                { label: 'รอ', value: current.analysis.waiting, color: 'second' },
                { label: 'ล้มเหลว', value: current.analysis.failed, color: 'failed' },
              ]}
            />
          </section>
        </main>
      </div>

      <p className={notice ? 'toast' : undefined} role="status">
        {notice}
        {notice && (
          <button type="button" className="text-button" onClick={() => setNotice('')}>
            ปิด
          </button>
        )}
      </p>
    </div>
  )
}
