import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ContactSalesDialog } from '../components/ContactSalesDialog'
import { Dialog } from '../components/Dialog'
import { PlanFinder } from '../components/PlanFinder'
import { BALANCE, OFFERS, PAYMENTS, creditValue, estimate, recommend } from '../data/billing'
import type { Answers, Billing as BillingType, Offer, Recommendation } from '../data/billing'

const BILLING_OPTIONS: { id: BillingType; label: string; detail: string; heading: string; note: string }[] = [
  {
    id: 'monthly',
    label: 'รายเดือน (Subscription)',
    detail: 'ได้เครดิตทุกเดือน เหมาะกับการโทรสม่ำเสมอ',
    heading: 'เลือกแพ็กเกจที่เหมาะกับทีมของคุณ',
    note: 'ต่ออายุทุกเดือนจนกว่าจะยกเลิก',
  },
  {
    id: 'topup',
    label: 'เติมเงิน (Top-up)',
    detail: 'ซื้อเครดิตครั้งเดียว ใช้เมื่อไรก็ได้',
    heading: 'เลือกยอดเติมเงิน',
    note: 'จ่ายครั้งเดียว ไม่เรียกเก็บรายเดือน จำนวนนาทีขึ้นกับโมเดลเสียง',
  },
]

/** Mockup: ยังไม่มีการชำระเงินจริง */
export function Billing() {
  const [billing, setBilling] = useState<BillingType>('monthly')
  const [answers, setAnswers] = useState<Answers>({})
  const [selected, setSelected] = useState<Offer | null>(null)
  const [finderOpen, setFinderOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const recommendation = recommend(answers)
  const option = BILLING_OPTIONS.find((item) => item.id === billing) ?? BILLING_OPTIONS[0]
  const { minutes, calls, callMinutes } = estimate(BALANCE.total)
  const closeOffer = () => setSelected(null)

  const showRecommendation = (target: Recommendation) => {
    setBilling(target.billing)
    setFinderOpen(false)
    // รอให้หน้าต่างปิดและรายการใหม่แสดงก่อน
    requestAnimationFrame(() => {
      const heading = document.getElementById(target.offerId ?? 'offers-heading')
      heading?.focus({ preventScroll: true })
      heading?.scrollIntoView({ block: 'center' })
    })
  }

  return (
    <AppShell page="แพ็กเกจและเครดิต">
      {(notify) => (
        <>
          <p className="row muted">
            แพ็กเกจและเครดิต <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <div className="row between page-head">
            <h1>แพ็กเกจและเครดิต</h1>
            <button type="button" className="button" onClick={() => setHistoryOpen(true)}>
              ประวัติการชำระ
            </button>
          </div>

          <div className="calls-container billing">
            <section className="balance" aria-labelledby="balance-heading">
              <div>
                <h2 id="balance-heading">เครดิตคงเหลือ</h2>
                <p className="balance-total">
                  {BALANCE.total.toLocaleString()} <span>เครดิต</span>
                </p>
                <p className="muted">
                  โทรได้ราว {minutes} นาที · มูลค่า ฿{creditValue(BALANCE.total)}
                </p>
                <p className="muted">
                  เช่น โทรสายละ {callMinutes} นาที ได้ประมาณ {calls} สาย (ขึ้นกับโมเดลเสียง)
                </p>
              </div>
              <div>
                <dl>
                  <div>
                    <dt>เครดิตจากแพ็กเกจ</dt>
                    <dd>{BALANCE.plan ? BALANCE.plan.toLocaleString() : 'ยังไม่มีแพ็กเกจ'}</dd>
                  </div>
                  <div>
                    <dt>เครดิตจากการเติมเงิน</dt>
                    <dd>เหลือ {BALANCE.topUp.toLocaleString()}</dd>
                  </div>
                </dl>
                <p className="muted">ใช้เครดิตจากแพ็กเกจก่อน แล้วจึงใช้เครดิตที่เติม</p>
              </div>
            </section>

            <section className="finder" aria-label="ช่วยเลือกแพ็กเกจ">
              <p>
                <strong>ไม่แน่ใจว่าแบบไหนเหมาะ?</strong> {recommendation && <span>เราแนะนำ {recommendation.name}</span>}
              </p>
              <button type="button" className="button primary" onClick={() => setFinderOpen(true)}>
                ช่วยฉันเลือก
              </button>
            </section>

            <section aria-labelledby="offers-heading">
              <div className="billing-modes" role="group" aria-label="รูปแบบการชำระเงิน">
                {BILLING_OPTIONS.map((item) => (
                  <button key={item.id} type="button" aria-pressed={item.id === billing} onClick={() => setBilling(item.id)}>
                    <strong>{item.label}</strong>
                    <span className="muted">{item.detail}</span>
                  </button>
                ))}
              </div>
              <h2 id="offers-heading" tabIndex={-1}>
                {option.heading}
              </h2>
              <p className="muted">{option.note}</p>
              <ul className="offers">
                {OFFERS[billing].map((offer) => (
                  <li key={offer.id} className={offer.popular ? 'popular' : undefined}>
                    <p className="offer-tags">
                      {offer.popular && <span className="tag">ยอดนิยม</span>}
                      {offer.id === recommendation?.offerId && <span className="tag">แนะนำสำหรับคุณ</span>}
                    </p>
                    <h3 id={offer.id} tabIndex={-1}>
                      {offer.name}
                    </h3>
                    <p className="muted">{offer.detail}</p>
                    <p className="offer-price">
                      {offer.price} {offer.period && <span>{offer.period}</span>}
                    </p>
                    <button
                      type="button"
                      className={offer.popular ? 'button primary' : 'button'}
                      onClick={() => setSelected(offer)}
                    >
                      {offer.contact ? 'ติดต่อทีมขาย' : billing === 'monthly' ? `เลือก ${offer.name}` : offer.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {finderOpen && (
            <PlanFinder
              answers={answers}
              recommendation={recommendation}
              onAnswer={setAnswers}
              onShow={showRecommendation}
              onClose={() => setFinderOpen(false)}
            />
          )}
          {selected?.contact && (
            <ContactSalesDialog
              onClose={closeOffer}
              onSend={() => {
                closeOffer()
                notify('ตัวอย่างนี้ยังไม่ส่งข้อมูลจริง ในระบบจริงทีมขายจะติดต่อกลับ')
              }}
            />
          )}
          {selected && !selected.contact && (
            <Dialog title={billing === 'monthly' ? `เลือกแพ็กเกจ ${selected.name}` : selected.name} onClose={closeOffer}>
              <p className="offer-price">
                {selected.price} {selected.period && <span>{selected.period}</span>}
              </p>
              <p>{billing === 'monthly' ? 'เรียกเก็บทุกเดือน' : 'จ่ายครั้งเดียว ไม่เรียกเก็บรายเดือน'}</p>
              <div className="dialog-actions">
                <button type="button" className="button" onClick={closeOffer}>
                  ยกเลิก
                </button>
                <button
                  type="button"
                  className="button primary"
                  onClick={() => {
                    closeOffer()
                    notify('ขั้นตอนชำระเงินยังไม่เปิดใช้งานในตัวอย่างนี้')
                  }}
                >
                  ไปชำระเงิน
                </button>
              </div>
            </Dialog>
          )}
          {historyOpen && (
            <Dialog title="ประวัติการชำระ" onClose={() => setHistoryOpen(false)}>
              <table className="data-table">
                <caption className="visually-hidden">ประวัติการชำระ</caption>
                <thead>
                  <tr>
                    <th scope="col">วันที่</th>
                    <th scope="col">รายการ</th>
                    <th scope="col">จำนวนเงิน</th>
                  </tr>
                </thead>
                <tbody>
                  {PAYMENTS.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.date}</td>
                      <td>{payment.item}</td>
                      <td>{payment.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="dialog-actions">
                <button type="button" className="button" onClick={() => setHistoryOpen(false)}>
                  ปิด
                </button>
              </div>
            </Dialog>
          )}
        </>
      )}
    </AppShell>
  )
}
