import { useState } from 'react'
import { FaqIcon } from '../components/Icons'
import { Waveform } from '../components/Waveform'
import { FAQS, LINKS } from '../data/content'
import { t } from '../i18n'

/** เปิดไว้หนึ่งข้อเสมอ สองฝั่งจึงสูงเท่ากันตลอด */
export function Faq() {
  const [openId, setOpenId] = useState(FAQS[0].id)

  return (
    <section id="faq" className="container faq">
      <div className="faq-side">
        <h2>{t('คำถามที่พบบ่อย')}</h2>
        <div className="faq-ask">
          <div className="faq-bubbles" aria-hidden="true">
            <span className="bubble">?</span>
            <span className="bubble mine">
              <Waveform bars={9} />
            </span>
          </div>
          <h3>{t('ยังไม่เจอคำตอบ?')}</h3>
          <p>{t('เล่างานของคุณให้ทีมฟัง แล้วเราช่วยดูว่าเริ่มจากตรงไหนดี')}</p>
          <a className="button primary" href={LINKS.contactSales}>
            {t('คุยกับทีมงาน')}
          </a>
        </div>
      </div>

      <div className="faq-list">
        {FAQS.map(({ id, question, answer, facts, link }) => (
          <details key={id} open={id === openId}>
            <summary
              aria-disabled={id === openId}
              onClick={(event) => {
                event.preventDefault()
                setOpenId(id)
              }}
            >
              <FaqIcon name={id} />
              <span>{question}</span>
            </summary>
            <div className="faq-answer">
              <p>{answer}</p>
              <dl>
                {facts.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <a href={link.href}>{link.label}</a>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
