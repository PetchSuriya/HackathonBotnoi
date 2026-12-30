import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Industry } from '../data/content'
import { PauseIcon, PlayIcon } from './Icons'
import { t } from '../i18n'

const BARS = 64
const TICK = 0.1

// บทสลับกันพูด เริ่มจากบอทเสมอ
const isBot = (index: number) => index % 2 === 0
const formatTime = (seconds: number) => `00:${String(Math.floor(seconds)).padStart(2, '0')}`

/** เวลาเริ่มและจบของแต่ละประโยค ประมาณจากความยาวข้อความ */
function getTimeline(lines: string[]) {
  let end = 0
  return lines.map((text) => {
    const start = end
    end += Math.max(1.6, text.length * 0.07)
    return { start, end }
  })
}

/** เล่นสายตัวอย่างแบบจำลอง ยังไม่มีเสียง: คลื่น บทสนทนา และสรุปหลังสายเดินไปพร้อมกัน */
export function CallReplay({ industry, autoPlay, onPlayingChange }: { industry: Industry; autoPlay: boolean; onPlayingChange: (playing: boolean) => void }) {
  const { lines, summary, audioSrc } = industry
  const timeline = getTimeline(lines)
  const duration = timeline[timeline.length - 1].end
  // null = ยังไม่เริ่ม แสดงบทสนทนาและสรุปครบให้อ่านได้เลย
  const [time, setTime] = useState<number | null>(autoPlay ? 0 : null)
  const [isPlaying, setIsPlaying] = useState(autoPlay)
  const isDone = time === null || time >= duration

  useEffect(() => {
    if (!isPlaying || time === null) return
    const timer = setTimeout(() => {
      const next = Math.min(duration, time + TICK)
      setTime(next)
      if (next >= duration) {
        setIsPlaying(false)
        onPlayingChange(false)
      }
    }, TICK * 1000)
    return () => clearTimeout(timer)
  }, [isPlaying, time, duration, onPlayingChange])

  const play = (from: number) => {
    setTime(from)
    setIsPlaying(true)
    onPlayingChange(true)
  }
  const toggle = () => {
    if (!isPlaying) return play(isDone ? 0 : time)
    setIsPlaying(false)
    onPlayingChange(false)
  }

  return (
    <div className="replay">
      {audioSrc ? (
        <audio controls src={audioSrc} />
      ) : (
        <div className="player">
          <button type="button" className="play" aria-label={isPlaying ? t('หยุดสายตัวอย่าง') : t('เล่นสายตัวอย่าง')} onClick={toggle}>
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <div className={isPlaying ? 'track-wave playing' : 'track-wave'}>
            {Array.from({ length: BARS }, (_, index) => {
              const at = ((index + 0.5) / BARS) * duration
              const line = timeline.findIndex(({ end }) => at < end)
              const height = 26 + Math.abs(Math.sin(index * 0.7 + line) * 44 + Math.sin(index * 1.9) * 28)
              const state = time === null || at <= time ? ' played' : ''
              return (
                <i
                  key={index}
                  className={(isBot(line) ? 'bot' : 'caller') + state}
                  style={{ height: `${height}%`, '--delay': `${-(index % 7) / 10}s` } as CSSProperties}
                />
              )
            })}
            <input
              type="range"
              min={0}
              max={duration}
              step={0.1}
              value={time ?? 0}
              aria-label={t('ตำแหน่งในสาย')}
              aria-valuetext={t`${formatTime(time ?? 0)} จาก ${formatTime(duration)}`}
              onChange={(event) => setTime(Number(event.target.value))}
            />
          </div>
          <span className="muted">
            {time !== null && `${formatTime(time)} / `}
            {formatTime(duration)}
          </span>
        </div>
      )}

      <ol className="replay-lines">
        {lines.map((text, index) => {
          const { start, end } = timeline[index]
          const state = isDone ? '' : time < start ? ' waiting' : time < end ? ' speaking' : ''
          return (
            <li key={text}>
              <button type="button" className={`bubble${isBot(index) ? '' : ' mine'}${state}`} disabled={Boolean(audioSrc)} onClick={() => play(start)}>
                <span className="visually-hidden">{isBot(index) ? t('น้องบอทน้อย') : t('ลูกค้า')}: </span>
                {text}
              </button>
            </li>
          )
        })}
      </ol>

      <div className={isDone ? 'call-summary' : 'call-summary waiting'}>
        <h4>{t('บอทสรุปให้หลังวางสาย')}</h4>
        <dl>
          {summary.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
