import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ContactSalesDialog } from '../components/ContactSalesDialog'
import { CreditTank } from '../components/CreditTank'
import { Dialog } from '../components/Dialog'
import { PlanCards } from '../components/PlanCards'
import { PlanFinder } from '../components/PlanFinder'
import { TopUpPicker } from '../components/TopUpPicker'
import { OFFERS, PAYMENTS, recommend } from '../data/billing'
import type { Answers, Billing as BillingType, Offer, Recommendation } from '../data/billing'
import { t } from '../i18n'

const BILLING_OPTIONS: { id: BillingType; label: string; detail: string; heading: string; note: string }[] = [
  {
    id: 'topup',
    label: t('เติมเงิน'),
    detail: t('ซื้อครั้งเดียว ใช้เมื่อไรก็ได้'),
    heading: t('เติมเท่าไรดี'),
    note: t('กดเลือกยอดแล้วดูระดับในถัง จำนวนนาทีขึ้นกับโมเดลเสียง'),
  },
  {
    id: 'monthly',
    label: t('รายเดือน'),
    detail: t('ได้เครดิตทุกเดือน เหมาะกับการโทรสม่ำเสมอ'),
    heading: t('เลือกตามขนาดธุรกิจของคุณ'),
    note: t('ต่ออายุทุกเดือนจนกว่าจะยกเลิก และใช้เครดิตจากแพ็กเกจก่อนเครดิตที่เติม'),
  },
]

/** Mockup: ยังไม่มีการชำระเงินจริง */
export function Billing() {
  const [billing, setBilling] = useState<BillingType>('topup')
  const [topUp, setTopUp] = useState(OFFERS.topup[1])
  const [answers, setAnswers] = useState<Answers>({})
  const [selected, setSelected] = useState<Offer | null>(null)
  const [finderOpen, setFinderOpen] = useState(false)
  const recommendation = recommend(answers)
  const option = BILLING_OPTIONS.find((item) => item.id === billing) ?? BILLING_OPTIONS[0]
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
    <AppShell page={t('แพ็กเกจและเครดิต')} width="fluid">
      {(notify) => (
        <>
          <p className="row muted">
            {t('แพ็กเกจและเครดิต')} <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="row between page-head">
            <h1>{t('แพ็กเกจและเครดิต')}</h1>
            <button type="button" className="button" onClick={() => setFinderOpen(true)}>
              {t('ไม่แน่ใจ? ช่วยฉันเลือก')}
            </button>
          </div>

          <div className="calls-container">
            <div className="billing">
              <CreditTank added={billing === 'topup' ? (topUp.credits ?? 0) : 0} />

              <section className="billing-offers" aria-labelledby="offers-heading">
                <div className="pay-modes" role="group" aria-label={t('รูปแบบการชำระเงิน')}>
                  {BILLING_OPTIONS.map((item) => (
                    <button key={item.id} type="button" aria-pressed={item.id === billing} onClick={() => setBilling(item.id)}>
                      <strong>{item.label}</strong>
                      <span>{item.detail}</span>
                    </button>
                  ))}
                </div>
                <h2 id="offers-heading" tabIndex={-1}>
                  {option.heading}
                </h2>
                <p className="muted">{option.note}</p>
                {recommendation?.billing === billing && (
                  <p className="finder-pick">
                    {t('แนะนำสำหรับคุณ:')} <strong>{recommendation.name}</strong> · {recommendation.reason}
                  </p>
                )}
                {billing === 'topup' ? (
                  <TopUpPicker value={topUp} onChange={setTopUp} onPay={() => notify(t('ขั้นตอนชำระเงินยังไม่เปิดใช้งานในตัวอย่างนี้'))} />
                ) : (
                  <PlanCards recommendedId={recommendation?.offerId} onSelect={setSelected} />
                )}
              </section>
            </div>

            <section className="receipts" aria-labelledby="receipts-heading">
              <h2 id="receipts-heading">{t('ประวัติการชำระ')}</h2>
              <ul>
                {PAYMENTS.map((payment) => (
                  <li key={payment.id}>
                    <div>
                      <p className="muted">{payment.date}</p>
                      <p>{payment.item}</p>
                      <strong>{payment.amount}</strong>
                    </div>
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
                notify(t('ตัวอย่างนี้ยังไม่ส่งข้อมูลจริง ในระบบจริงทีมขายจะติดต่อกลับ'))
              }}
            />
          )}
          {selected && !selected.contact && (
            <Dialog title={t`เลือกแพ็กเกจ ${selected.name}`} onClose={closeOffer}>
              <p className="offer-price">
                {selected.price} {selected.period && <span>{selected.period}</span>}
              </p>
              <p>{t('เรียกเก็บทุกเดือน')}</p>
              <div className="dialog-actions">
                <button type="button" className="button" onClick={closeOffer}>
                  {t('ยกเลิก')}
                </button>
                <button
                  type="button"
                  className="button primary steady"
                  onClick={() => {
                    closeOffer()
                    notify(t('ขั้นตอนชำระเงินยังไม่เปิดใช้งานในตัวอย่างนี้'))
                  }}
                >
                  {t('ไปชำระเงิน')}
                </button>
              </div>
            </Dialog>
          )}
        </>
      )}
    </AppShell>
  )
}
