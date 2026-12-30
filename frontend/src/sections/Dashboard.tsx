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
import { StartGuide } from '../components/StartGuide'
import { getCalls } from '../data/analysis'
import type { Call } from '../data/analysis'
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
  getHourCounts,
  getSeries,
  summarize,
} from '../data/dashboard'
import type { Granularity, Metric, Summary } from '../data/dashboard'
import { t } from '../i18n'

const GRANULARITIES: { id: Granularity; label: string }[] = [
  { id: 'hour', label: t('ชม.') },
  { id: 'day', label: t('วัน') },
  { id: 'week', label: t('สัปดาห์') },
  { id: 'month', label: t('เดือน') },
]

const RECENT_COUNT = 5
/** จุดเยอะกว่านี้เส้นเทียบจะซ้อนกันจนอ่านไม่ออก */
const MAX_COMPARED = 31

const getRate = ({ success, total }: Pick<Summary, 'success' | 'total'>) => (total ? Math.round((success / total) * 100) : 0)

const toCount = (value: number) => value.toLocaleString()

function Delta({ value, unit, isGood }: { value: number; unit: string; isGood?: boolean }) {
  if (value === 0) return <p className="muted">{t('เท่ากับช่วงก่อน')}</p>
  const tone = isGood === undefined ? '' : isGood ? ' good' : ' bad'
  return (
    <p className={`delta${tone}`}>
      <span aria-hidden="true">{value > 0 ? '▲' : '▼'}</span> {value > 0 ? t('เพิ่มขึ้น') : t('ลดลง')} {Math.abs(value)}
      {unit}
    </p>
  )
}

function findBusiestDay(counts: number[][]) {
  const totals = counts.map((row) => row.reduce((sum, count) => sum + count, 0))
  return t`วัน${WEEKDAYS[totals.indexOf(Math.max(...totals))].name}`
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
export function Dashboard() {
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
  }, [agent, source, range])
  const { points, previousPoints } = useMemo(() => {
    const filter = { agent, source }
    const series = getSeries(filter, range.days, granularity)
    // เดือนยาวไม่เท่ากัน จึงเทียบจุดต่อจุดกับช่วงก่อนไม่ได้
    const canCompare = granularity !== 'month' && series.length <= MAX_COMPARED
    return { points: series, previousPoints: canCompare ? getSeries(filter, range.days, granularity, 1) : undefined }
  }, [agent, source, range, granularity])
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
  }, [agent, source, range])
  // แสดงทุก Agent เสมอ เพื่อให้เทียบกันได้แม้กำลังกรองอยู่
  const ranking = useMemo(
    () =>
      AGENTS.map((name) => {
        const summary = summarize({ agent: name, source }, range.days)
        return { name, total: summary.total, rate: getRate(summary) }
      }).sort((a, b) => b.rate - a.rate),
    [source, range],
  )

  const rate = getRate(current)
  const rateChange = rate - getRate(previous)
  const duration = Math.round(current.seconds / current.total)
  const percentChange = (now: number, before: number) => Math.round((now / before - 1) * 100)
  const toBaht = (seconds: number) => (seconds / 60) * BAHT_PER_MINUTE

  const best = ranking[0]
  const lowest = ranking[ranking.length - 1]
  const tips = [
    agent === ALL
      ? t`${best.name}ทำได้ดีสุด สำเร็จ ${best.rate}% เลยครับ`
      : t`${agent}อยู่อันดับ ${ranking.findIndex((item) => item.name === agent) + 1} จาก ${ranking.length} Agent ครับ`,
    t`ช่วง ${findBusiestHours(hourCounts)} น. มีสายเริ่มเยอะสุดครับ`,
    ...(agent === ALL && lowest.rate < best.rate ? [t`${lowest.name}สำเร็จ ${lowest.rate}% ลองเพิ่มความรู้ให้ดูไหมครับ`] : []),
    ...(current.analysis.waiting ? [t`มี ${toCount(current.analysis.waiting)} สายรอวิเคราะห์อยู่ครับ`] : []),
  ]

  const getAnalysisHref = (call?: Call) => {
    const params = new URLSearchParams({ days: String(range.days) })
    if (agent !== ALL) params.set('agent', agent)
    if (call) params.set('call', call.id)
    return `/analysis.html?${params}`
  }

  return (
    <AppShell page="Dashboard" width="full">
      <DashboardHero rate={rate} change={rateChange} total={current.total} busiest={findBusiestDay(hourCounts)} tips={tips} />

      <StartGuide />

      <div className="filters">
        <div className="row">
          <Select label={t('ช่วงเวลา')} options={RANGES.map((item) => item.label)} value={range.label} onChange={changeRange} />
          <Select label="Agent" options={[ALL, ...AGENTS]} value={agent} onChange={setAgent} />
          <Select label={t('แหล่งสาย')} options={[ALL, ...SOURCES]} value={source} onChange={setSource} />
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
            {t('ล้างตัวกรอง')}
          </button>
        )}
      </div>

      <div className="dash-grid">
        <section className="kpis" aria-label={t('ตัวเลขสำคัญ')}>
          <KpiCard title={t('สายทั้งหมด')} icon="phone" color="total" value={current.total} format={toCount} trend={trend.map((point) => point.total)}>
            <Delta value={percentChange(current.total, previous.total)} unit="%" />
          </KpiCard>
          <KpiCard title={t('สำเร็จ')} icon="check" color="success" value={rate} format={(value) => `${value}%`} trend={trend.map((point) => point.success / point.total)}>
            <Delta value={rateChange} unit={t(' จุด')} isGood={rateChange > 0} />
          </KpiCard>
          <KpiCard title={t('เวลาคุยเฉลี่ย')} icon="clock" color="violet" value={duration} format={formatDuration} trend={trend.map((point) => point.seconds / point.total)}>
            <Delta value={percentChange(duration, previous.seconds / previous.total)} unit="%" />
          </KpiCard>
          <KpiCard
            title={t('ค่าใช้จ่าย')}
            icon="card"
            color="amber"
            value={Math.round(toBaht(current.seconds))}
            format={(value) => `฿${toCount(value)}`}
            trend={trend.map((point) => toBaht(point.seconds))}
          >
            <p className="muted">
              {t`เครดิตเหลือ ${CREDIT_LEFT.toLocaleString()}`} <a href="/billing.html">{t('เติม')}</a>
            </p>
          </KpiCard>
        </section>

        <section className="dash-card chart-card wide">
          <div className="row between">
            <h2>{t('จำนวนสายตามเวลา')}</h2>
            <div className="segmented">
              <ChoiceGroup
                label={t('ความละเอียดของกราฟ')}
                options={GRANULARITIES.map((item) => ({ ...item, disabled: !range.granularities.includes(item.id) }))}
                value={granularity}
                onChange={(id) => setPreferredGranularity(id as Granularity)}
              />
            </div>
          </div>
          <div className="row between">
            <ChoiceGroup label={t('ประเภทสาย')} options={METRICS} value={metric} onChange={(id) => setMetric(id as Metric)} />
            {previousPoints && (
              <p className={`chart-legend muted ${metric}`}>
                <i /> {t('ช่วงนี้')} <i className="previous" /> {t('ช่วงก่อน')}
              </p>
            )}
          </div>
          <AreaChart label={t('กราฟจำนวนสายตามเวลา')} points={points} previous={previousPoints} metric={metric} />
          <details>
            <summary>{t('ดูเป็นตาราง')}</summary>
            <div className="table-scroll" tabIndex={0} role="region" aria-label={t('ตารางจำนวนสายตามเวลา')}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t('เวลา')}</th>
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

        <AgentRanking agents={ranking} selected={agent} onSelect={setAgent} />
        <BusyHours counts={hourCounts} />
        <RecentCalls calls={recentCalls} getHref={getAnalysisHref} />

        <section className="shares" aria-label={t('สัดส่วนสาย')}>
          <ShareCard
            title={t('แหล่งสาย')}
            parts={[
              { label: SOURCES[0], value: current.bySource[0], color: 'main' },
              { label: SOURCES[1], value: current.bySource[1], color: 'cyan' },
            ]}
          />
          <ShareCard
            title={t('ผลการโทร')}
            parts={[
              { label: t('สำเร็จ'), value: current.success, color: 'success' },
              { label: t('ไม่สำเร็จ'), value: current.failed, color: 'failed' },
            ]}
          />
          <ShareCard
            title={t('การวิเคราะห์')}
            parts={[
              { label: t('เสร็จ'), value: current.analysis.done, color: 'success' },
              { label: t('รอ'), value: current.analysis.waiting, color: 'second' },
              { label: t('ล้มเหลว'), value: current.analysis.failed, color: 'failed' },
            ]}
          />
        </section>
      </div>
    </AppShell>
  )
}
