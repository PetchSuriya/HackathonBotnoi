import { useState } from 'react'
import { flushSync } from 'react-dom'
import { AccountNav } from '../components/AccountNav'
import { AppShell } from '../components/AppShell'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { ContactSalesDialog } from '../components/ContactSalesDialog'
import { Dialog } from '../components/Dialog'
import { PlanFinder } from '../components/PlanFinder'
import { BALANCE, OFFERS, PAYMENTS, estimate, recommend } from '../data/billing'
import type { Answers, Billing as BillingType, Offer, Recommendation } from '../data/billing'

const BILLING_OPTIONS = [
  { id: 'monthly', label: 'รายเดือน (Subscription)' },
  { id: 'topup', label: 'เติมเงิน (Top-up)' },
]

/** Mockup: ยังไม่มีการชำระเงินจริง */
export function Billing() {
  const [billing, setBilling] = useState<BillingType>('monthly')
  const [answers, setAnswers] = useState<Answers>({})
  const [selected, setSelected] = useState<Offer | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const recommendation = recommend(answers)
  const { minutes, calls, callMinutes } = estimate(BALANCE.total)
  const closeOffer = () => setSelected(null)

  const showRecommendation = (target: Recommendation) => {
    flushSync(() => setBilling(target.billing))
    const heading = document.getElementById(target.offerId ?? 'offers-heading')
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'center' })
  }

  return (
    <AppShell page="บัญชี">
      {(notify) => (
        <>
          <p className="row muted">
            บัญชี <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <h1>แพ็กเกจและเครดิต</h1>

          <div className="calls-container billing">
            <AccountNav current="แพ็กเกจและเครดิต" notify={notify} />

            <section className="balance" aria-labelledby="balance-heading">
              <div>
                <h2 id="balance-heading">เครดิตคงเหลือ</h2>
                <p className="balance-total">
                  {BALANCE.total.toLocaleString()} เครดิต ≈ {minutes} นาที
                </p>
                <p className="muted">
                  เช่น โทรสายละ {callMinutes} นาที ได้ประมาณ {calls} สาย (ขึ้นกับโมเดลเสียง)
                </p>
              </div>
              <div className="balance-side">
                <p className="muted">
                  แพ็กเกจ {BALANCE.plan.toLocaleString()} · เติมเงิน {BALANCE.topUp.toLocaleString()}
                </p>
                <button type="button" className="button" onClick={() => setHistoryOpen(true)}>
                  ประวัติการชำระ
                </button>
              </div>
            </section>

            <PlanFinder answers={answers} recommendation={recommendation} onAnswer={setAnswers} onShow={showRecommendation} />

            <section aria-labelledby="offers-heading">
              <h2 id="offers-heading" className="visually-hidden" tabIndex={-1}>
                {billing === 'monthly' ? 'แพ็กเกจรายเดือน' : 'เติมเงิน'}
              </h2>
              <ChoiceGroup
                label="รูปแบบการชำระเงิน"
                options={BILLING_OPTIONS}
                value={billing}
                onChange={(id) => setBilling(id as BillingType)}
              />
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
                    <p className="offer-price">{offer.price}</p>
                    <p className="muted">{offer.detail}</p>
                    <button
                      type="button"
                      className={offer.popular ? 'button primary' : 'button'}
                      aria-describedby={offer.id}
                      onClick={() => setSelected(offer)}
                    >
                      {offer.contact ? 'ติดต่อทีมขาย' : 'เลือก'}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>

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
              <p className="offer-price">{selected.price}</p>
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
