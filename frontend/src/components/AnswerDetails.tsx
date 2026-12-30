import type { ChatAgent } from '../data/chatbots'
import type { TestTurn } from '../data/chatTest'
import { NavIcon } from './Icons'
import { t } from '../i18n'

/** เบื้องหลังคำตอบ: บอทเอาคำตอบมาจากไหน และถ้าไม่ดีต้องไปแก้ที่หน้าไหน */
export function AnswerDetails({ bot, turn }: { bot: ChatAgent; turn?: TestTurn }) {
  const editHref = `/chatbots.html?edit=${encodeURIComponent(bot.name)}`
  return (
    <section className="rehearsal-card answer-details" aria-labelledby="details-heading">
      <h2 id="details-heading">{t('เบื้องหลังคำตอบ')}</h2>
      {!turn ? (
        <p>{t('พอบอทตอบแล้ว ตรงนี้จะบอกว่าบอทเอาคำตอบมาจากไหน')}</p>
      ) : (
        <>
          <ol key={turn.question + turn.text}>
            <li>
              <span className="detail-icon">
                <NavIcon name="user" />
              </span>
              <div>
                <span className="muted">{t('ลูกค้าถาม')}</span>
                <p>{turn.question}</p>
              </div>
            </li>
            <li className={turn.known ? undefined : 'missing'}>
              <span className="detail-icon">
                <NavIcon name={turn.tool ? 'tools' : turn.known ? 'knowledge' : 'search'} />
              </span>
              <div>
                <span className="muted">{turn.tool ? t('ใช้เครื่องมือ') : turn.known ? t('ใช้ข้อมูลที่ตั้งไว้ในบอท') : t('หาข้อมูลไม่เจอ')}</span>
                <p>{turn.tool ?? (turn.known ? bot.description : t('บอทยังไม่มีข้อมูลเรื่องนี้'))}</p>
              </div>
            </li>
            <li>
              <span className="detail-icon">
                <NavIcon name="channels" />
              </span>
              <div>
                <span className="muted">{turn.known ? t('บอทตอบ') : t('บอทตอบตามที่ตั้งไว้เมื่อไม่รู้')}</span>
                <p>{turn.text}</p>
              </div>
            </li>
          </ol>
          <div className="row">
            {turn.tool && (
              <a className="button" href="/tools.html?mode=chat">
                {t('ดูเครื่องมือ')}
              </a>
            )}
            {!turn.known && (
              <a className="button primary" href="/knowledge.html?mode=chat">
                {t('เพิ่มความรู้')}
              </a>
            )}
            <a className="button" href={editHref}>
              {t('แก้บอท')}
            </a>
          </div>
        </>
      )}
    </section>
  )
}
