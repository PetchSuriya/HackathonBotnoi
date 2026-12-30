import type { CSSProperties } from 'react'
import { BALANCE, creditValue, estimate } from '../data/billing'
import { useCountUp } from './motion'
import { RobotFigure } from './MiniRobot'
import { t } from '../i18n'

// ระดับน้ำใช้บอกมากน้อยเท่านั้น ใช้รากที่สองเพื่อให้ยอดน้อยยังเห็นความต่าง
const FULL = 305_000
const getLevel = (credits: number) => 0.15 + 0.85 * Math.min(1, Math.sqrt(credits / FULL))

/** ถังเครดิต น้องบอทลอยอยู่บนเครดิตที่มี added คือยอดที่กำลังเลือกเติม ยังไม่ได้จ่าย */
export function CreditTank({ added }: { added: number }) {
  const total = BALANCE.total + added
  const shown = useCountUp(total)
  const { minutes, calls, callMinutes } = estimate(total)

  return (
    <section className={added ? 'credit-tank cheer' : 'credit-tank'} aria-labelledby="balance-heading" style={{ '--level': getLevel(total) } as CSSProperties}>
      <div className="tank-text">
        <h2 id="balance-heading">{t('เครดิตคงเหลือ')}</h2>
        <p className="tank-total">
          {BALANCE.total.toLocaleString()} <span>{t('เครดิต')}</span>
        </p>
        <p>
          {t`มูลค่า ฿${creditValue(BALANCE.total)} · ${BALANCE.plan ? t`จากแพ็กเกจ ${BALANCE.plan.toLocaleString()}` : t('จากการเติมเงินทั้งหมด')}`}
        </p>
        <p className="tank-minutes">
          {added > 0 && (
            <span>
              {t('ถ้าเติม จะมี')} <b aria-hidden="true">{shown.toLocaleString()}</b>
              <b className="visually-hidden">{total.toLocaleString()}</b> {t('เครดิต')}
            </span>
          )}
          <strong>{t`โทรได้ราว ${minutes} นาที`}</strong>
          <span>
            {t`หรือสายละ ${callMinutes} นาที ได้ ${calls} สาย`}
          </span>
        </p>
      </div>
      <div className="tank-space" aria-hidden="true">
        <div className="tank-water">
          <div className="tank-robot">
            <RobotFigure />
            <i />
          </div>
          <span className="tank-wave back" />
          <span className="tank-wave" />
          <span className="tank-body">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
      </div>
    </section>
  )
}
