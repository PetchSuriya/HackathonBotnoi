import { ApiPlayground } from '../components/ApiPlayground'
import { LINKS } from '../data/content'
import { t } from '../i18n'

export function Developers() {
  return (
    <section id="developers" className="container">
      <div className="row between section-head">
        <div>
          <h2>{t('ต่อยอดด้วย Developer API')}</h2>
          <p className="muted">{t('ส่ง request เดียว บอทโทรหาลูกค้าให้ทันที ลองกดดูได้ (จำลอง ไม่ได้โทรจริง)')}</p>
        </div>
        <a className="button" href={LINKS.apiDocs}>
          {t('สำรวจ API Documentation')}
        </a>
      </div>
      <ApiPlayground />
    </section>
  )
}
