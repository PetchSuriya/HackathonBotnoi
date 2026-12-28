interface AgentBindingsProps {
  legend: string
  items: { id: string; name: string; detail: string; disabled?: boolean }[]
  selected: string[]
  /** ข้อความเมื่อยังไม่มีรายการให้เลือก */
  empty: string
  onChange: (selected: string[]) => void
}

/** รายการ Tool หรือชุดความรู้ที่ติ๊กเลือกให้ Agent ใช้ */
export function AgentBindings({ legend, items, selected, empty, onChange }: AgentBindingsProps) {
  if (!items.length) return <p className="muted">{empty}</p>
  return (
    <fieldset className="bindings">
      <legend className="visually-hidden">{legend}</legend>
      {items.map((item) => (
        <label key={item.id} className="start-option">
          <input
            type="checkbox"
            checked={selected.includes(item.id)}
            disabled={item.disabled}
            onChange={(event) => onChange(event.target.checked ? [...selected, item.id] : selected.filter((id) => id !== item.id))}
          />
          <span>
            <strong>{item.name}</strong>
            <span className="muted">{item.detail}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
