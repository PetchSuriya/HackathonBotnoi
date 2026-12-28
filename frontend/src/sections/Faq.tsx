import { FAQS } from '../data/content'

export function Faq() {
  return (
    <section id="faq" className="container faq">
      <h2>คำถามที่พบบ่อย</h2>
      {FAQS.map((faq) => (
        <details key={faq.question}>
          <summary>{faq.question}</summary>
          <p className="muted">{faq.answer}</p>
        </details>
      ))}
    </section>
  )
}
