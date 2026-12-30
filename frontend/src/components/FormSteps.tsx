import { t } from '../i18n'

interface FormStepsProps {
  labels: string[]
  current: number
  isComplete: (index: number) => boolean
  onSelect: (index: number) => void
}

/** แถบขั้นตอนของฟอร์มใน FormDrawer กดไปขั้นไหนก่อนก็ได้ */
export function FormSteps({ labels, current, isComplete, onSelect }: FormStepsProps) {
  return (
    <ol className="form-steps">
      {labels.map((label, index) => (
        <li key={label}>
          <button type="button" className="button" aria-current={index === current ? 'step' : undefined} onClick={() => onSelect(index)}>
            <span aria-hidden="true">{isComplete(index) ? '✓' : index + 1}</span> {label}
            {isComplete(index) && <span className="visually-hidden"> {t('ครบแล้ว')}</span>}
          </button>
        </li>
      ))}
    </ol>
  )
}
