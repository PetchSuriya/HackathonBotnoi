import { useState } from 'react'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { AnalysisMock, AnswerMock, CallMock } from '../components/Mockups'
import { PRODUCTS } from '../data/content'

const OPTIONS = PRODUCTS.map(({ id, name, status }) => ({
  id,
  label: `${name} · ${status}`,
}))

// เรียงตาม features ของ Voicebot
const MOCKS = [CallMock, AnswerMock, AnalysisMock]

export function Features() {
  const [productId, setProductId] = useState(PRODUCTS[0].id)
  const product = PRODUCTS.find(({ id }) => id === productId) ?? PRODUCTS[0]

  return (
    <section id="features" className="container">
      <h2>ทำงานแทนทีมได้ทั้งวัน</h2>
      <ChoiceGroup label="เลือกผลิตภัณฑ์" options={OPTIONS} value={productId} onChange={setProductId} />

      {product.features.length === 0 && <p className="coming-soon">{product.name} เร็วๆ นี้</p>}
      {product.features.map((feature, index) => {
        const Mock = MOCKS[index]
        return (
          <article key={feature.title} className="feature">
            <Mock />
            <div>
              <p className="feature-number">{String(index + 1).padStart(2, '0')}</p>
              <h3>{feature.title}</h3>
              <p className="muted">{feature.description}</p>
            </div>
          </article>
        )
      })}
    </section>
  )
}
