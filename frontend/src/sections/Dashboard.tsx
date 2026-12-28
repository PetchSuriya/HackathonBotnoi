import { useMemo, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { AreaChart } from '../components/AreaChart'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { Select } from '../components/Select'
import { ShareCard } from '../components/ShareCard'
import type { Mode } from '../components/Sidebar'
import { CHAT_AGENTS } from '../data/chatChannels'
import { CHAT_SOURCES, chatActivity } from '../data/chatDashboard'
import { AGENTS, ALL, BAHT_PER_MINUTE, CREDIT_LEFT, METRICS, RANGES, SOURCES, formatDuration, voiceActivity } from '../data/dashboard'
import type { Granularity, Metric, Summary } from '../data/dashboard'

const GRANULARITIES: { id: Granularity; label: string }[] = [
  { id: 'hour', label: 'ชม.' },
  { id: 'day', label: 'วัน' },
  { id: 'week', label: 'สัปดาห์' },
  { id: 'month', label: 'เดือน' },
]

const CONTENT = {
  voice: { ...voiceActivity, agents: AGENTS, sources: SOURCES, unit: 'สาย', source: 'แหล่งสาย', result: 'ผลการโทร', time: 'เวลาคุยเฉลี่ย' },
  chat: { ...chatActivity, agents: CHAT_AGENTS, sources: CHAT_SOURCES, unit: 'แชท', source: 'ช่องทาง', result: 'ผลของแชท', time: 'เวลาตอบเฉลี่ย' },
}

function getHeadline(unit: string, total: number, rate: number, change: number) {
  if (!total) return `ยังไม่มี${unit}ที่ตรงกับตัวกรองนี้`
  if (change > 0) return `${unit}ช่วงนี้ไปได้ดี — สำเร็จ ${rate}% สูงกว่าช่วงก่อน`
  if (change < 0) return `${unit}ช่วงนี้ควรดูเพิ่ม — สำเร็จ ${rate}% ต่ำกว่าช่วงก่อน`
  return `${unit}ช่วงนี้ทรงตัว — สำเร็จ ${rate}% เท่ากับช่วงก่อน`
}

const getRate = ({ success, total }: Summary) => (total ? Math.round((success / total) * 100) : 0)

function Delta({ value, unit }: { value: number; unit: string }) {
  if (value === 0) return <p className="muted">เท่ากับช่วงก่อน</p>
  return (
    <p className="muted">
      <span aria-hidden="true">{value > 0 ? '▲' : '▼'}</span> {value > 0 ? 'เพิ่มขึ้น' : 'ลดลง'} {Math.abs(value)}
      {unit}
    </p>
  )
}

/** Mockup: ใช้ข้อมูลจำลองทั้งหมด */
export function Dashboard({ mode = 'voice' }: { mode?: Mode }) {
  const { summarize, getSeries, agents, sources, unit, ...labels } = CONTENT[mode]
  const [rangeLabel, setRangeLabel] = useState(RANGES[0].label)
  const [agent, setAgent] = useState(ALL)
  const [source, setSource] = useState(ALL)
  const [preferredGranularity, setPreferredGranularity] = useState<Granularity>('day')
  const [metric, setMetric] = useState<Metric>('total')

  const range = RANGES.find((item) => item.label === rangeLabel) ?? RANGES[0]
  const granularity = range.granularities.includes(preferredGranularity) ? preferredGranularity : range.granularities[0]

  const { current, previous } = useMemo(() => {
    const filter = { agent, source }
    return { current: summarize(filter, range.days), previous: summarize(filter, range.days, 1) }
  }, [summarize, agent, source, range])
  const points = useMemo(
    () => getSeries({ agent, source }, range.days, granularity),
    [getSeries, agent, source, range, granularity],
  )

  const rate = getRate(current)
  const rateChange = rate - getRate(previous)
  // แชทตอบภายในไม่กี่วินาที จึงแสดงทศนิยม
  const getAverage = ({ seconds, total }: Summary) => (mode === 'chat' ? Math.round((seconds * 10) / (total || 1)) / 10 : Math.round(seconds / (total || 1)))
  const duration = getAverage(current)
  const previousDuration = previous.seconds / (previous.total || 1)
  const percentChange = (now: number, before: number) => (before ? Math.round((now / before - 1) * 100) : 0)

  return (
    <AppShell mode={mode} page="Dashboard">
      <p className="row muted">
        Dashboard <span className="tag">ข้อมูลจำลอง</span>
      </p>
      <h1>{getHeadline(unit, current.total, rate, rateChange)}</h1>

      <div className="filters">
        <div className="row">
          <Select label="ช่วงเวลา" options={RANGES.map((item) => item.label)} value={range.label} onChange={setRangeLabel} />
          <Select label="Agent" options={[ALL, ...agents]} value={agent} onChange={setAgent} />
          <Select label={labels.source} options={[ALL, ...sources]} value={source} onChange={setSource} />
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
          <h2>{unit}ทั้งหมด</h2>
          <p className="kpi">{current.total.toLocaleString()}</p>
          <Delta value={percentChange(current.total, previous.total)} unit="%" />
        </div>
        <div>
          <h2>{labels.time}</h2>
          <p className="kpi">{mode === 'chat' ? `${duration} วิ` : formatDuration(duration)}</p>
          <Delta value={percentChange(duration, previousDuration)} unit="%" />
        </div>
        <div>
          <h2>สำเร็จ</h2>
          <p className="kpi">{rate}%</p>
          <Delta value={rateChange} unit=" จุด" />
        </div>
        <div>
          {mode === 'chat' ? (
            <>
              <h2>แชทเฉลี่ยต่อวัน</h2>
              <p className="kpi">{Math.round(current.total / range.days).toLocaleString()}</p>
              <p className="muted">จาก {range.days} วัน</p>
            </>
          ) : (
            <>
              <h2>ค่าใช้จ่าย</h2>
              <p className="kpi">฿{Math.round((current.seconds / 60) * BAHT_PER_MINUTE).toLocaleString()}</p>
              <p className="muted">เครดิตเหลือ {CREDIT_LEFT.toLocaleString()}</p>
            </>
          )}
        </div>
      </section>

      <section className="chart-card">
        <div className="row between">
          <h2>จำนวน{unit}ตามเวลา</h2>
          <ChoiceGroup label={`ประเภท${unit}`} options={METRICS} value={metric} onChange={(id) => setMetric(id as Metric)} />
        </div>
        <AreaChart label={`กราฟจำนวน${unit}ตามเวลา`} points={points} metric={metric} />
        <details>
          <summary>ดูเป็นตาราง</summary>
          <div className="table-scroll" tabIndex={0} role="region" aria-label={`ตารางจำนวน${unit}ตามเวลา`}>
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

      <section className="shares" aria-label={`สัดส่วน${unit}`}>
        <ShareCard
          unit={unit}
          title={labels.source}
          parts={[
            { label: sources[0], value: current.bySource[0], color: 'success' },
            { label: sources[1], value: current.bySource[1], color: 'second' },
          ]}
        />
        <ShareCard
          unit={unit}
          title={labels.result}
          parts={[
            { label: 'สำเร็จ', value: current.success, color: 'success' },
            { label: 'ไม่สำเร็จ', value: current.failed, color: 'failed' },
          ]}
        />
        <ShareCard
          unit={unit}
          title="การวิเคราะห์"
          parts={[
            { label: 'เสร็จ', value: current.analysis.done, color: 'success' },
            { label: 'รอ', value: current.analysis.waiting, color: 'second' },
            { label: 'ล้มเหลว', value: current.analysis.failed, color: 'failed' },
          ]}
        />
      </section>
    </AppShell>
  )
}
