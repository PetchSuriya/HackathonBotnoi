const WIDTH = 120
const HEIGHT = 36
const EDGE = 4

/** เส้นแนวโน้มเล็กๆ ใต้ตัวเลข ดูทิศทางอย่างเดียว ค่าละเอียดอยู่ในกราฟใหญ่ */
export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const spread = Math.max(...values) - min
  const x = (i: number) => (i / (values.length - 1)) * WIDTH
  const y = (value: number) => (spread ? HEIGHT - EDGE - ((value - min) / spread) * (HEIGHT - EDGE * 2) : HEIGHT / 2)
  const line = values.map((value, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(value).toFixed(1)}`).join('')
  return (
    <svg className="sparkline" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
      <path className="area" d={`${line}V${HEIGHT}H0Z`} />
      <path className="line" d={line} />
    </svg>
  )
}
