import { useState } from 'react'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { AnswerDemo, DayDemo, WeekDemo } from '../components/FeatureDemos'
import { PRODUCTS } from '../data/content'
import { t } from '../i18n'

const OPTIONS = PRODUCTS.map(({ id, name, status }) => ({
  id,
  label: `${name} · ${status}`,
}))

// เรียงตาม features ของ Voicebot
const DEMOS = [DayDemo, AnswerDemo, WeekDemo]

export function Features() {
  const [productId, setProductId] = useState(PRODUCTS[0].id)
  const product = PRODUCTS.find(({ id }) => id === productId) ?? PRODUCTS[0]

  return (
    <section id="features" className="container">
      <h2>{t('ทำงานแทนทีมได้ทั้งวัน')}</h2>
      <ChoiceGroup label={t('เลือกผลิตภัณฑ์')} options={OPTIONS} value={productId} onChange={setProductId} />

      {product.features.length === 0 ? (
        <p className="coming-soon">{t`${product.name} เร็วๆ นี้`}</p>
      ) : (
        <div className="features">
          {product.features.map((feature, index) => {
            const Demo = DEMOS[index]
            return (
              <article key={feature.title} className="feature">
                <div>
                  <h3>{feature.title}</h3>
                  <p className="muted">{feature.description}</p>
                </div>
                <Demo />
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
