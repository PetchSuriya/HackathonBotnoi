import { AgentMock, ConnectMock, KnowledgeMock, TestMock } from '../components/Mockups'
import { STEPS } from '../data/content'

// เรียงตาม STEPS
const MOCKS = [AgentMock, KnowledgeMock, TestMock, ConnectMock]

export function HowItWorks() {
  return (
    <section id="how" className="container">
      <h2>4 ขั้น จากเอกสาร สู่เสียงที่พร้อมรับสาย</h2>
      <ol className="steps">
        {STEPS.map((step, index) => {
          const Mock = MOCKS[index]
          return (
            <li key={step.title}>
              <span className="step-number">{index + 1}</span>
              <h3>{step.title}</h3>
              <p className="muted">{step.description}</p>
              <Mock />
            </li>
          )
        })}
      </ol>
    </section>
  )
}
