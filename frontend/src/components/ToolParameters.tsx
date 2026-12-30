import { PARAMETER_TYPES, createParameter } from '../data/tools'
import type { Parameter, ParameterType } from '../data/tools'
import { NavIcon } from './Icons'
import { t } from '../i18n'

interface ToolParametersProps {
  parameters: Parameter[]
  invalid: boolean
  onChange: (parameters: Parameter[]) => void
}

export function ToolParameters({ parameters, invalid, onChange }: ToolParametersProps) {
  const update = (id: string, change: Partial<Parameter>) => onChange(parameters.map((row) => (row.id === id ? { ...row, ...change } : row)))

  return (
    <>
      {parameters.length > 0 ? (
        <ul className="parameters">
          {parameters.map((row, index) => (
            <li key={row.id}>
              <input
                type="text"
                aria-label={t`ชื่อพารามิเตอร์ที่ ${index + 1}`}
                aria-invalid={invalid}
                aria-describedby="tool-parameters-error"
                placeholder={t('ชื่อ เช่น order_id')}
                autoCapitalize="none"
                spellCheck={false}
                value={row.name}
                onChange={(event) => update(row.id, { name: event.target.value })}
              />
              <select aria-label={t`ชนิดของพารามิเตอร์ที่ ${index + 1}`} value={row.type} onChange={(event) => update(row.id, { type: event.target.value as ParameterType })}>
                {PARAMETER_TYPES.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="side-toggle"
                aria-label={t`ลบพารามิเตอร์ที่ ${index + 1}`}
                onClick={() => onChange(parameters.filter((item) => item.id !== row.id))}
              >
                <NavIcon name="close" />
              </button>
              <input
                type="text"
                aria-label={t`คำอธิบายพารามิเตอร์ที่ ${index + 1}`}
                placeholder={t('คืออะไร เช่น เลขออร์เดอร์ของลูกค้า')}
                value={row.description}
                onChange={(event) => update(row.id, { description: event.target.value })}
              />
              <label className="check">
                <input type="checkbox" checked={row.required} onChange={(event) => update(row.id, { required: event.target.checked })} />
                {t('จำเป็น')}
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t('ยังไม่มีพารามิเตอร์')}</p>
      )}
      <button type="button" className="text-button" onClick={() => onChange([...parameters, createParameter()])}>
        {t('+ เพิ่มพารามิเตอร์')}
      </button>
    </>
  )
}
