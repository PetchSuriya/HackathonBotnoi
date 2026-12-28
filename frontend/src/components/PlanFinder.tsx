import { QUESTIONS } from '../data/billing'
import type { Answers, Recommendation } from '../data/billing'
import { ChoiceGroup } from './ChoiceGroup'

interface PlanFinderProps {
  answers: Answers
  recommendation: Recommendation | null
  onAnswer: (answers: Answers) => void
  onShow: (recommendation: Recommendation) => void
}

/** คำถาม 3 ข้อช่วยเลือกแพ็กเกจ */
export function PlanFinder({ answers, recommendation, onAnswer, onShow }: PlanFinderProps) {
  return (
    <section className="finder" aria-labelledby="finder-heading">
      <h2 id="finder-heading">ไม่แน่ใจว่าแบบไหน? ตอบ 3 ข้อ</h2>
      <div className="finder-questions">
        {QUESTIONS.map((question) => (
          <div key={question.id}>
            <p>{question.label}</p>
            <ChoiceGroup
              label={question.label}
              options={[...question.options]}
              value={answers[question.id] ?? ''}
              onChange={(id) => onAnswer({ ...answers, [question.id]: id })}
            />
          </div>
        ))}
      </div>
      <div className="finder-result">
        <p role="status" className={recommendation ? undefined : 'muted'}>
          {recommendation ? (
            <>
              แนะนำ <strong>{recommendation.name}</strong> · {recommendation.reason}
            </>
          ) : (
            'ตอบครบแล้วจะแนะนำแบบที่เหมาะให้ตรงนี้'
          )}
        </p>
        {recommendation && (
          <button type="button" className="text-button" onClick={() => onShow(recommendation)}>
            ดูตัวเลือกนี้ →
          </button>
        )}
      </div>
    </section>
  )
}
