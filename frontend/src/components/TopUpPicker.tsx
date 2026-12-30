import type { CSSProperties } from 'react'
import { BALANCE, OFFERS } from '../data/billing'
import type { Offer } from '../data/billing'

// จำนวนเหรียญในภาพ เรียงตามยอดเติมเงิน ใช้บอกมากน้อยเท่านั้น
const COINS = [1, 2, 4, 7]

interface TopUpPickerProps {
  value: Offer
  onChange: (offer: Offer) => void
  onPay: () => void
}

/** เลือกยอดเติมเงิน แล้วดูสรุปก่อนจ่าย */
export function TopUpPicker({ value, onChange, onPay }: TopUpPickerProps) {
  const credits = value.credits ?? 0
  return (
    <>
      <div className="coin-cards" role="group" aria-label="ยอดเติมเงิน">
        {OFFERS.topup.map((offer, index) => (
          <button key={offer.id} type="button" aria-pressed={offer.id === value.id} onClick={() => onChange(offer)}>
            <span className="coin-pile" aria-hidden="true">
              {Array.from({ length: COINS[index] }, (_, coin) => (
                <i key={coin} style={{ '--index': coin } as CSSProperties} />
              ))}
            </span>
            <strong>{offer.price}</strong>
            <span>{offer.credits?.toLocaleString()} เครดิต</span>
          </button>
        ))}
      </div>
      <div className="pay-bar">
        <dl>
          <div>
            <dt>มีอยู่</dt>
            <dd>{BALANCE.total.toLocaleString()}</dd>
          </div>
          <div>
            <dt>เติมเพิ่ม</dt>
            <dd>+{credits.toLocaleString()}</dd>
          </div>
          <div>
            <dt>รวมเป็น</dt>
            <dd>{(BALANCE.total + credits).toLocaleString()} เครดิต</dd>
          </div>
        </dl>
        <button type="button" className="button primary steady" onClick={onPay}>
          ไปชำระเงิน {value.price}
        </button>
      </div>
    </>
  )
}
