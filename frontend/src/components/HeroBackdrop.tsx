const WAVE_STEPS = 48

/** คลื่น 4 ลูกยาว 2 จอ เลื่อนไปครึ่งหนึ่งแล้วต่อกันพอดี จึงวนได้ไม่สะดุด */
function getWavePath(base: number, height: number, shift: number) {
  const points = Array.from({ length: WAVE_STEPS + 1 }, (_, i) => {
    const angle = (i / WAVE_STEPS) * Math.PI * 2 * 2
    const y = base + (Math.sin(angle * 2 + shift) * 0.65 + Math.sin(angle + shift * 2) * 0.35) * height
    return `${(i / WAVE_STEPS) * 200} ${y.toFixed(1)}`
  })
  return `M${points.join('L')}V100H0Z`
}

const WAVES = [getWavePath(42, 34, 0), getWavePath(56, 28, 2), getWavePath(72, 20, 4)]

/** คลื่นไหลที่ขอบล่าง วางใน .hero-backdrop */
export function HeroWaves() {
  return WAVES.map((path) => (
    <svg key={path} className="hero-wave" viewBox="0 0 200 100" preserveAspectRatio="none">
      <path d={path} />
    </svg>
  ))
}

/** พื้นหลังส่วนบนของหน้าแรก: วงเสียงแผ่จากการ์ดเดโม และคลื่นไหลที่ขอบล่าง */
export function HeroBackdrop({ active }: { active: boolean }) {
  return (
    <div className={active ? 'hero-backdrop active' : 'hero-backdrop'} aria-hidden="true">
      <div className="container sound-rings">
        <i />
        <i />
        <i />
        <i />
      </div>
      <HeroWaves />
    </div>
  )
}
