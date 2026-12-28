interface ChoiceGroupProps {
  label: string
  options: { id: string; label: string }[]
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
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
