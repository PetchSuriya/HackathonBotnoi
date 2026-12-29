import type { ReactNode } from 'react'

interface ChoiceGroupProps {
  label: string
  options: readonly { id: string; label: string; icon?: ReactNode; disabled?: boolean }[]
  value: string
  onChange: (id: string) => void
}

/** กลุ่มปุ่มที่เลือกได้ทีละหนึ่งตัว */
export function ChoiceGroup({ label, options, value, onChange }: ChoiceGroupProps) {
  return (
    <div className="row" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="button"
          aria-pressed={option.id === value}
          disabled={option.disabled}
          onClick={() => onChange(option.id)}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  )
}
