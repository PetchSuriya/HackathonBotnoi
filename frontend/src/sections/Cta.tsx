import { WaveField } from '../components/WaveField'
import { LINKS } from '../data/content'

export function Cta() {
  return (
    <section id="cta" className="container center cta">
      <h2>พร้อมให้ลูกค้าได้ยินเสียงใหม่ของคุณไหม</h2>
      <div className="row center">
        <a className="button primary" href={LINKS.startFree}>
          เริ่มสร้าง AI Agent
        </a>
        <a className="button" href={LINKS.bookDemo}>
          จอง Demo กับทีม
        </a>
      </div>
      <WaveField />
    </section>
  )
}
