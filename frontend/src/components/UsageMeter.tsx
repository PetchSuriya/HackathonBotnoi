interface UsageMeterProps {
  label: string
  value: number
  max: number
  /** ข้อความที่แสดง เช่น 4.9 / 50 MB */
  text: string
}

export function UsageMeter({ label, value, max, text }: UsageMeterProps) {
  return (
    <div className="usage">
      <p>
        <span className="muted">{label}</span> {text}
      </p>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text}>
        {value > 0 && <i style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />}
      </div>
    </div>
  )
}
