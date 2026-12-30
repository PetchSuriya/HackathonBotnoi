import { WaveField } from '../components/WaveField'
import { LINKS } from '../data/content'
import { t } from '../i18n'

export function Cta() {
  return (
    <section id="cta" className="container center cta">
      <h2>{t('พร้อมให้ลูกค้าได้ยินเสียงใหม่ของคุณไหม')}</h2>
      <div className="row center">
        <a className="button primary" href={LINKS.startFree}>
          {t('เริ่มสร้าง AI Agent')}
        </a>
        <a className="button" href={LINKS.bookDemo}>
          {t('จอง Demo กับทีม')}
        </a>
      </div>
      <WaveField />
    </section>
  )
}
