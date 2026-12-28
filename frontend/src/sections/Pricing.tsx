import { useState } from 'react'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { PLANS } from '../data/content'

const BILLING_OPTIONS = [
  { id: 'monthly', label: 'รายเดือน' },
  { id: 'credit', label: 'เติมเครดิต' },
]

export function Pricing() {
  const [billing, setBilling] = useState('monthly')

  return (
    <section id="pricing" className="container">
      <div className="row between">
        <h2>แพ็กเกจ</h2>
        <ChoiceGroup label="รูปแบบการชำระเงิน" options={BILLING_OPTIONS} value={billing} onChange={setBilling} />
      </div>

      {billing === 'credit' ? (
        <p className="coming-soon">[รายละเอียดการเติมเครดิต]</p>
      ) : (
        <div className="plans">
          {PLANS.map((plan) => (
            <article key={plan.name} className={plan.popular ? 'panel popular' : 'panel'}>
              <h3>
                {plan.name}
                {plan.popular && <span className="tag">ยอดนิยม</span>}
              </h3>
              <p className="price">{plan.price}</p>
              <p className="muted">{plan.description}</p>
              <a className={plan.popular ? 'button primary' : 'button'} href={plan.cta.href}>
                {plan.cta.label}
              </a>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
