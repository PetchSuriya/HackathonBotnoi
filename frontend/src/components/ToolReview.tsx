import { AUTH_TYPES, PARAMETER_TYPES, TOOL_TYPES } from '../data/tools'
import type { ToolStep, ToolValues } from '../data/tools'
import { t } from '../i18n'

interface ToolReviewProps {
  /** ผ่าน cleanTool แล้ว */
  values: ToolValues
  issues: { step: ToolStep; text: string }[]
  onEdit: (step: ToolStep) => void
}

export function ToolReview({ values, issues, onEdit }: ToolReviewProps) {
  const { kind, auth, headers, parameters } = values
  const rows: { label: string; value: string; step: ToolStep }[] = [
    { label: t('ประเภท'), value: TOOL_TYPES.find((item) => item.id === kind)?.label ?? '', step: 'basics' },
    { label: t('ชื่อ Tool'), value: values.name || t('ยังไม่ได้ตั้ง'), step: 'basics' },
    { label: t('คำอธิบาย'), value: values.description || '–', step: 'basics' },
  ]
  if (kind === 'http')
    rows.push(
      { label: t('เรียกไปที่'), value: values.target ? `${values.method} ${values.target}` : t('ยังไม่ได้ใส่ URL'), step: 'request' },
      { label: t('ยืนยันตัวตน'), value: AUTH_TYPES.find((item) => item.id === auth.type)?.label ?? '', step: 'request' },
      { label: 'Headers', value: headers.map((row) => row.name).join(', ') || t('ไม่มี'), step: 'request' },
      { label: t('รอไม่เกิน'), value: t`${values.timeout || '–'} วินาที`, step: 'request' },
    )
  if (kind === 'http' || kind === 'relay')
    rows.push({
      label: t('พารามิเตอร์'),
      value:
        parameters
          .map((row) => `${row.name} (${PARAMETER_TYPES.find((type) => type.id === row.type)?.label}${row.required ? '' : t(', ไม่บังคับ')})`)
          .join(', ') || t('ไม่มี'),
      step: 'parameters',
    })
  if (kind === 'handoff') rows.push({ label: t('ส่งต่อให้'), value: values.agents.join(', ') || t('ยังไม่ได้เลือก'), step: 'agents' })

  return (
    <>
      <h3>{t('ตรวจสอบก่อนบันทึก')}</h3>
      <dl className="review">
        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
            <dd>
              <button type="button" className="text-button" aria-label={t`แก้${row.label}`} onClick={() => onEdit(row.step)}>
                {t('แก้')}
              </button>
            </dd>
          </div>
        ))}
      </dl>
      {issues.length > 0 && (
        <div className="review-issues">
          <strong>{t`ยังบันทึกไม่ได้ เหลืออีก ${issues.length} เรื่อง`}</strong>
          <ul>
            {issues.map((issue) => (
              <li key={issue.text}>
                {issue.text}
                <button type="button" className="text-button" aria-label={t`ไปแก้: ${issue.text}`} onClick={() => onEdit(issue.step)}>
                  {t('ไปแก้')}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
