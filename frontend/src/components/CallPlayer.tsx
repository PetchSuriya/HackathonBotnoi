import type { CSSProperties } from 'react'
import type { Line } from '../data/analysis'
import { formatDuration, noise } from '../data/dashboard'
import { PauseIcon, PlayIcon } from './Icons'
import { t } from '../i18n'

const BARS = 72
const SPEEDS = [1, 1.5, 2]

interface CallPlayerProps {
  seed: number
  seconds: number
  lines: Line[]
  position: number
  playing: boolean
  speed: number
  onSeek: (position: number) => void
  onToggle: () => void
  onSpeed: (speed: number) => void
}

/** Mockup: คลื่นเสียงจำลอง สีบอกว่าช่วงนั้นใครพูด ตรงกับบทสนทนา */
export function CallPlayer({ seed, seconds, lines, position, playing, speed, onSeek, onToggle, onSpeed }: CallPlayerProps) {
  const played = (position / seconds) * BARS
  return (
    <div className="call-player">
      <button type="button" className="play" aria-label={playing ? t('หยุดชั่วคราว') : t('เล่นเสียง')} onClick={onToggle}>
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <div className={playing ? 'call-wave playing' : 'call-wave'}>
        {Array.from({ length: BARS }, (_, i) => {
          const speaker = lines[Math.floor((i / BARS) * lines.length)].speaker
          const style = { height: `${Math.round(22 + 78 * noise(seed + i * 0.7))}%`, '--delay': `${-(i % 7) / 10}s` } as CSSProperties
          return <i key={i} className={`${speaker === t('บอท') ? 'bot' : 'caller'}${i < played ? ' played' : ''}`} style={style} />
        })}
        <input
          type="range"
          aria-label={t('ตำแหน่งเสียง')}
          aria-valuetext={t`${formatDuration(position)} จาก ${formatDuration(seconds)}`}
          min={0}
          max={seconds}
          value={position}
          onChange={(event) => onSeek(Number(event.target.value))}
        />
      </div>
      <div className="player-info">
        <span>
          {formatDuration(position)} / {formatDuration(seconds)}
        </span>
        <span className="speakers">
          <i className="bot" /> {t('บอท')} <i className="caller" /> {t('ลูกค้า')} <span>{t('· ยังไม่มีเสียงจริง')}</span>
        </span>
        <button
          type="button"
          aria-label={t`ความเร็ว ${speed} เท่า กดเพื่อเปลี่ยน`}
          onClick={() => onSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
        >
          {speed}x
        </button>
      </div>
    </div>
  )
}
