import { useMemo, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { AgentRanking } from '../components/AgentRanking'
import { AreaChart } from '../components/AreaChart'
import { BusyHours } from '../components/BusyHours'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { DashboardHero } from '../components/DashboardHero'
import { KpiCard } from '../components/KpiCard'
import { RecentCalls } from '../components/RecentCalls'
import { Select } from '../components/Select'
import { ShareCard } from '../components/ShareCard'
import type { Mode } from '../components/Sidebar'
import { voiceAnalysis } from '../data/analysis'
import type { Call } from '../data/analysis'
import { chatAnalysis } from '../data/chatAnalysis'
import { CHAT_AGENTS } from '../data/chatChannels'
import { CHAT_SOURCES, chatActivity } from '../data/chatDashboard'
import {
  AGENTS,
  ALL,
  BAHT_PER_MINUTE,
  CREDIT_LEFT,
  METRICS,
  OPEN_HOURS,
  RANGES,
  SOURCES,
  WEEKDAYS,
  formatDuration,
  formatHour,
  voiceActivity,
} from '../data/dashboard'
import type { Granularity, Metric, Summary } from '../data/dashboard'

const GRANULARITIES: { id: Granularity; label: string }[] = [
  { id: 'hour', label: 'ชม.' },
  { id: 'day', label: 'วัน' },
  { id: 'week', label: 'สัปดาห์' },
  { id: 'month', label: 'เดือน' },
]

const CONTENT = {
  voice: { ...voiceActivity, getCalls: voiceAnalysis.getCalls, agents: AGENTS, sources: SOURCES, unit: 'สาย', sourceLabel: 'แหล่งสาย', resultLabel: 'ผลการโทร', timeLabel: 'เวลาคุยเฉลี่ย', analysisPage: '/analysis.html' },
  chat: { ...chatActivity, getCalls: chatAnalysis.getCalls, agents: CHAT_AGENTS, sources: CHAT_SOURCES, unit: 'แชท', sourceLabel: 'ช่องทาง', resultLabel: 'ผลของแชท', timeLabel: 'เวลาตอบเฉลี่ย', analysisPage: '/chat-analysis.html' },
}

const RECENT_COUNT = 5
/** จุดเยอะกว่านี้เส้นเทียบจะซ้อนกันจนอ่านไม่ออก */
const MAX_COMPARED = 31

const getRate = ({ success, total }: Pick<Summary, 'success' | 'total'>) => (total ? Math.round((success / total) * 100) : 0)

const toCount = (value: number) => value.toLocaleString()

function Delta({ value, unit, isGood }: { value: number; unit: string; isGood?: boolean }) {
  if (value === 0) return <p className="muted">เท่ากับช่วงก่อน</p>
  const tone = isGood === undefined ? '' : isGood ? ' good' : ' bad'
  return (
    <p className={`delta${tone}`}>
      <span aria-hidden="true">{value > 0 ? '▲' : '▼'}</span> {value > 0 ? 'เพิ่มขึ้น' : 'ลดลง'} {Math.abs(value)}
      {unit}
    </p>
  )
}

function findBusiestDay(counts: number[][]) {
  const totals = counts.map((row) => row.reduce((sum, count) => sum + count, 0))
  return `วัน${WEEKDAYS[totals.indexOf(Math.max(...totals))].name}`
}

function findBusiestHours(counts: number[][]) {
  const totals = OPEN_HOURS.map((_, i) => counts.reduce((sum, row) => sum + row[i], 0))
  const max = Math.max(...totals)
  // อาจมีหลายชั่วโมงที่เท่ากัน
  return OPEN_HOURS.filter((_, i) => totals[i] === max)
    .map(formatHour)
    .join(', ')
}

/** Mockup: ใช้ข้อมูลจำลองทั้งหมด */
export function Dashboard({ mode = 'voice' }: { mode?: Mode }) {
  const { summarize, getSeries, getHourCounts, getCalls, agents, sources, unit, sourceLabel, resultLabel, timeLabel, analysisPage } = CONTENT[mode]
  const isChat = mode === 'chat'
  const [rangeLabel, setRangeLabel] = useState(RANGES[0].label)
  const [agent, setAgent] = useState(ALL)
  const [source, setSource] = useState(ALL)
  const [preferredGranularity, setPreferredGranularity] = useState<Granularity>('day')
  const [metric, setMetric] = useState<Metric>('total')

  const range = RANGES.find((item) => item.label === rangeLabel) ?? RANGES[0]
  const granularity = range.granularities.includes(preferredGranularity) ? preferredGranularity : range.granularities[0]

  /** ช่วงใหม่เริ่มที่ความละเอียดที่อ่านง่ายที่สุดของช่วงนั้น */
  const changeRange = (label: string) => {
    setRangeLabel(label)
    setPreferredGranularity(RANGES.find((item) => item.label === label)?.granularities[0] ?? 'day')
  }

  const { current, previous } = useMemo(() => {
    const filter = { agent, source }
    return { current: summarize(filter, range.days), previous: summarize(filter, range.days, 1) }
  }, [summarize, agent, source, range])
  const { points, previousPoints } = useMemo(() => {
    const filter = { agent, source }
    const series = getSeries(filter, range.days, granularity)
    // เดือนยาวไม่เท่ากัน จึงเทียบจุดต่อจุดกับช่วงก่อนไม่ได้
    const canCompare = granularity !== 'month' && series.length <= MAX_COMPARED
    return { points: series, previousPoints: canCompare ? getSeries(filter, range.days, granularity, 1) : undefined }
  }, [getSeries, agent, source, range, granularity])
  const { trend, hourCounts, recentCalls } = useMemo(() => {
    const filter = { agent, source }
    return {
      // ช่วงที่ไม่มีสายคำนวณค่าเฉลี่ยไม่ได้ จึงข้ามไป
      trend: getSeries(filter, range.days, range.granularities[0]).filter((point) => point.total),
      hourCounts: getHourCounts(filter, range.days),
      recentCalls: getCalls(agent, range.days)
        .filter((call) => source === ALL || call.source === source)
        .slice(0, RECENT_COUNT),
    }
  }, [getSeries, getHourCounts, getCalls, agent, source, range])
  // แสดงทุก Agent เสมอ เพื่อให้เทียบกันได้แม้กำลังกรองอยู่
  const ranking = useMemo(
    () =>
      agents.map((name) => {
        const summary = summarize({ agent: name, source }, range.days)
        return { name, total: summary.total, rate: getRate(summary) }
      }).sort((a, b) => b.rate - a.rate),
    [summarize, agents, source, range],
  )

  const rate = getRate(current)
  const rateChange = rate - getRate(previous)
  // แชทตอบภายในไม่กี่วินาที จึงเก็บเป็นหนึ่งในสิบวินาทีเพื่อแสดงทศนิยม
  const getAverage = ({ seconds, total }: Summary) => (total ? Math.round((seconds / total) * (isChat ? 10 : 1)) : 0)
  const duration = getAverage(current)
  const percentChange = (now: number, before: number) => (before ? Math.round((now / before - 1) * 100) : 0)
  const toBaht = (seconds: number) => (seconds / 60) * BAHT_PER_MINUTE

  // บาง Agent อาจไม่มีข้อมูลเมื่อกรองช่องทาง จึงไม่นับ
  const active = ranking.filter((item) => item.total)
  const best = active[0]
  const lowest = active[active.length - 1]
  const tips = !current.total ? ['ลองเปลี่ยนตัวกรองด้านล่างดูครับ'] : [
    agent === ALL
      ? `${best.name}ทำได้ดีสุด สำเร็จ ${best.rate}% เลยครับ`
      : `${agent}อยู่อันดับ ${active.findIndex((item) => item.name === agent) + 1} จาก ${active.length} Agent ครับ`,
    `ช่วง ${findBusiestHours(hourCounts)} น. มี${unit}เริ่มเยอะสุดครับ`,
    ...(agent === ALL && lowest.rate < best.rate ? [`${lowest.name}สำเร็จ ${lowest.rate}% ลองเพิ่มความรู้ให้ดูไหมครับ`] : []),
    ...(current.analysis.waiting ? [`มี ${toCount(current.analysis.waiting)} ${unit}รอวิเคราะห์อยู่ครับ`] : []),
  ]

  const getAnalysisHref = (call?: Call) => {
    const params = new URLSearchParams({ days: String(range.days) })
    if (agent !== ALL) params.set('agent', agent)
    if (call) params.set('call', call.id)
    return `${analysisPage}?${params}`
  }

  return (
    <AppShell mode={mode} page="Dashboard" width="full">
      <DashboardHero mode={mode} unit={unit} rate={rate} change={rateChange} total={current.total} busiest={findBusiestDay(hourCounts)} tips={tips} />

      <div className="filters">
        <div className="row">
          <Select label="ช่วงเวลา" options={RANGES.map((item) => item.label)} value={range.label} onChange={changeRange} />
          <Select label="Agent" options={[ALL, ...agents]} value={agent} onChange={setAgent} />
          <Select label={sourceLabel} options={[ALL, ...sources]} value={source} onChange={setSource} />
        </div>
        {(agent !== ALL || source !== ALL) && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setAgent(ALL)
              setSource(ALL)
            }}
          >
            ล้างตัวกรอง
          </button>
        )}
      </div>

      <div className="dash-grid">
        <section className="kpis" aria-label="ตัวเลขสำคัญ">
          <KpiCard title={`${unit}ทั้งหมด`} icon={isChat ? 'channels' : 'phone'} color="total" value={current.total} format={toCount} trend={trend.map((point) => point.total)}>
            <Delta value={percentChange(current.total, previous.total)} unit="%" />
          </KpiCard>
          <KpiCard title="สำเร็จ" icon="check" color="success" value={rate} format={(value) => `${value}%`} trend={trend.map((point) => point.success / point.total)}>
            <Delta value={rateChange} unit=" จุด" isGood={rateChange > 0} />
          </KpiCard>
          <KpiCard title={timeLabel} icon="clock" color="violet" value={duration} format={isChat ? (value) => `${value / 10} วิ` : formatDuration} trend={trend.map((point) => point.seconds / point.total)}>
            <Delta value={percentChange(current.seconds / (current.total || 1), previous.seconds / (previous.total || 1))} unit="%" />
          </KpiCard>
          {isChat ? (
            <KpiCard title="แชทเฉลี่ยต่อวัน" icon="calendar" color="amber" value={Math.round(current.total / range.days)} format={toCount} trend={[]}>
              <p className="muted">จาก {range.days} วัน</p>
            </KpiCard>
          ) : (
            <KpiCard
              title="ค่าใช้จ่าย"
              icon="card"
              color="amber"
              value={Math.round(toBaht(current.seconds))}
              format={(value) => `฿${toCount(value)}`}
              trend={trend.map((point) => toBaht(point.seconds))}
            >
              <p className="muted">
                เครดิตเหลือ {CREDIT_LEFT.toLocaleString()} <a href="/billing.html">เติม</a>
              </p>
            </KpiCard>
          )}
        </section>

        <section className="dash-card chart-card wide">
          <div className="row between">
            <h2>จำนวน{unit}ตามเวลา</h2>
            <div className="segmented">
              <ChoiceGroup
                label="ความละเอียดของกราฟ"
                options={GRANULARITIES.map((item) => ({ ...item, disabled: !range.granularities.includes(item.id) }))}
                value={granularity}
                onChange={(id) => setPreferredGranularity(id as Granularity)}
              />
            </div>
          </div>
          <div className="row between">
            <ChoiceGroup label={`ประเภท${unit}`} options={METRICS} value={metric} onChange={(id) => setMetric(id as Metric)} />
            {previousPoints && (
              <p className={`chart-legend muted ${metric}`}>
                <i /> ช่วงนี้ <i className="previous" /> ช่วงก่อน
              </p>
            )}
          </div>
          <AreaChart label={`กราฟจำนวน${unit}ตามเวลา`} points={points} previous={previousPoints} metric={metric} />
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

        <AgentRanking unit={unit} agents={ranking} selected={agent} onSelect={setAgent} />
        <BusyHours unit={unit} counts={hourCounts} />
        <RecentCalls unit={unit} calls={recentCalls} getHref={getAnalysisHref} />

        <section className="shares" aria-label={`สัดส่วน${unit}`}>
          <ShareCard
            unit={unit}
            title={sourceLabel}
            parts={[
              { label: sources[0], value: current.bySource[0], color: 'main' },
              { label: sources[1], value: current.bySource[1], color: 'cyan' },
            ]}
          />
          <ShareCard
            unit={unit}
            title={resultLabel}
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
      </div>
    </AppShell>
  )
}
