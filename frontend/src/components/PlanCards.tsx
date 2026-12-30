import { PLANS } from '../data/content'
import { OFFERS } from '../data/billing'
import type { Offer } from '../data/billing'
import { BusinessArt } from './BusinessArt'
import { NavIcon } from './Icons'
import { t } from '../i18n'

interface PlanCardsProps {
  recommendedId?: string
  onSelect: (offer: Offer) => void
}

/** แพ็กเกจรายเดือน ภาพร้านใหญ่ขึ้นตามแพ็กเกจ */
export function PlanCards({ recommendedId, onSelect }: PlanCardsProps) {
  return (
    <ul className="crew-cards">
      {OFFERS.monthly.map((offer) => {
        const plan = PLANS.find(({ id }) => id === offer.id)
        const recommended = offer.id === recommendedId
        const best = recommendedId ? recommended : offer.popular
        return (
          <li key={offer.id} className={best ? `${offer.id} best` : offer.id}>
            <p className="crew-tags">
              {offer.popular && <span className="tag">{t('ยอดนิยม')}</span>}
              {recommended && <span className="tag">{t('แนะนำสำหรับคุณ')}</span>}
            </p>
            <div className="crew">
              <BusinessArt planId={offer.id} />
            </div>
            <h3 id={offer.id} tabIndex={-1}>
              {offer.name}
            </h3>
            <p className="muted">{offer.detail}</p>
            <p className="crew-lines">
              <NavIcon name="phone" />
              {plan?.description}
            </p>
            <p className="offer-price">
              {offer.price} {offer.period && <span>{offer.period}</span>}
            </p>
            <button type="button" className={best ? 'button primary' : 'button'} onClick={() => onSelect(offer)}>
              {offer.contact ? t('ติดต่อทีมขาย') : t`เลือก ${offer.name}`}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
