import type { CSSProperties } from 'react'

interface WaveformProps {
  bars?: number
  active?: boolean
}

export function Waveform({ bars = 48, active = false }: WaveformProps) {
  return (
    <div className={active ? 'waveform active' : 'waveform'} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => {
        const height = 22 + Math.abs(Math.sin(i * 0.55) * 48 + Math.sin(i * 1.7) * 28)
        const style = { height: `${Math.round(height)}%`, '--delay': `${-(i % 9) / 10}s` } as CSSProperties
        return <i key={i} style={style} />
      })}
    </div>
  )
}
