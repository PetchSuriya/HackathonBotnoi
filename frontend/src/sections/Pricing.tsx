import { useState } from 'react'
import type { CSSProperties } from 'react'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { PersonIcon } from '../components/Icons'
import { useSeen } from '../components/motion'
import { OFFERS } from '../data/billing'
import { LINKS, PLANS } from '../data/content'
import { t } from '../i18n'

const BILLING_OPTIONS = [
  { id: 'monthly', label: t('รายเดือน') },
  { id: 'credit', label: t('เติมเครดิต') },
]

const MAX_CALLS = 8
// จำนวนเหรียญในภาพ เรียงตามยอดเติมเงิน ใช้บอกมากน้อยเท่านั้น
const COINS = [1, 2, 4, 7]

/** เลื่อนจำนวนสายแล้วเห็นว่าแต่ละแพ็กเกจรับพร้อมกันได้กี่สาย */
function MonthlyPlans() {
  const { ref, seen } = useSeen<HTMLDivElement>(0.2)
  const [calls, setCalls] = useState(5)
  const best = PLANS.find(({ lines }) => lines === null || lines >= calls) ?? PLANS[PLANS.length - 1]

  return (
    <div ref={ref} className={seen ? 'seen' : undefined}>
      <div className="call-picker">
        <label htmlFor="plan-calls">{t('ลูกค้าโทรพร้อมกันกี่สาย')}</label>
        <input
          id="plan-calls"
          className="slider"
          type="range"
          min={1}
          max={MAX_CALLS}
          value={calls}
          aria-valuetext={t`${calls} สาย`}
          style={{ '--fill': `${((calls - 1) / (MAX_CALLS - 1)) * 100}%` } as CSSProperties}
          onChange={(event) => setCalls(Number(event.target.value))}
        />
        <p role="status">
          <b>{calls}</b> {t('สาย พอดีกับ')} <strong key={best.id}>{best.name}</strong>
        </p>
      </div>

      <div className="plans">
        {PLANS.map((plan) => {
          const isBest = plan === best
          const answered = Math.min(calls, plan.lines ?? calls)
          const people = plan.lines ?? MAX_CALLS
          // เกิน 3 คนแบ่งเป็นสองแถว
          const columns = people > 3 ? Math.ceil(people / 2) : people
          return (
            <article key={plan.id} className={isBest ? 'plan best' : 'plan'}>
              <h3>
                {plan.name}
                {plan.popular && <span className="tag">{t('ยอดนิยม')}</span>}
              </h3>
              <div className="plan-people" aria-hidden="true" style={{ '--columns': columns } as CSSProperties}>
                {Array.from({ length: people }, (_, index) => (
                  <span key={index} className={index < answered ? 'on' : undefined} style={{ '--index': index } as CSSProperties}>
                    <PersonIcon />
                  </span>
                ))}
              </div>
              <p className="plan-fit">{answered < calls ? t`รับได้ ${answered} จาก ${calls} สาย` : t`รับครบ ${calls} สาย`}</p>
              <p className="price">
                {plan.price} {plan.period && <span>{plan.period}</span>}
              </p>
              <p className="muted">{plan.description}</p>
              <a className={isBest ? 'button primary' : 'button'} href={plan.cta.href}>
                {plan.cta.label}
              </a>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function TopUps() {
  return (
    <div className="plans">
      {OFFERS.topup.map((offer, index) => (
        <article key={offer.id} className="plan">
          <h3 className="price">{offer.price}</h3>
          <div className="coins" aria-hidden="true">
            {Array.from({ length: COINS[index] }, (_, coin) => (
              <i key={coin} style={{ '--index': coin } as CSSProperties} />
            ))}
          </div>
          <p className="muted">{offer.detail}</p>
          <a className="button" href={LINKS.startFree}>
            {t('เติมเครดิต')}
          </a>
        </article>
      ))}
    </div>
  )
}

export function Pricing() {
  const [billing, setBilling] = useState('monthly')

  return (
    <section id="pricing" className="container">
      <div className="row between">
        <h2>
          {t('แพ็กเกจ')} <span className="tag">{t('ราคาตัวอย่าง')}</span>
        </h2>
        <ChoiceGroup label={t('รูปแบบการชำระเงิน')} options={BILLING_OPTIONS} value={billing} onChange={setBilling} />
      </div>
      {billing === 'credit' ? <TopUps /> : <MonthlyPlans />}
    </section>
  )
}
