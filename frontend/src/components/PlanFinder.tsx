import { QUESTIONS } from '../data/billing'
import type { Answers, Recommendation } from '../data/billing'
import { ChoiceGroup } from './ChoiceGroup'
import { Dialog } from './Dialog'

interface PlanFinderProps {
  answers: Answers
  recommendation: Recommendation | null
  onAnswer: (answers: Answers) => void
  onShow: (recommendation: Recommendation) => void
  onClose: () => void
}

/** คำถาม 3 ข้อช่วยเลือกแพ็กเกจ */
export function PlanFinder({ answers, recommendation, onAnswer, onShow, onClose }: PlanFinderProps) {
  return (
    <Dialog title="ตอบ 3 ข้อ แล้วเราจะแนะนำให้" onClose={onClose}>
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
      <p role="status" className={recommendation ? 'finder-result' : 'finder-result muted'}>
        {recommendation ? (
          <>
            แนะนำ <strong>{recommendation.name}</strong> · {recommendation.reason}
          </>
        ) : (
          'ตอบครบแล้วจะแนะนำแบบที่เหมาะให้ตรงนี้'
        )}
      </p>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={onClose}>
          ปิด
        </button>
        <button type="button" className="button primary" disabled={!recommendation} onClick={() => recommendation && onShow(recommendation)}>
          ดูตัวเลือกนี้
        </button>
      </div>
    </Dialog>
  )
}
