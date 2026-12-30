import { useState } from 'react'
import { t } from '../i18n'

interface CopyButtonProps {
  text: string
  /** สิ่งที่คัดลอก ใช้บอกโปรแกรมอ่านหน้าจอ */
  subject: string
}

export function CopyButton({ text, subject }: CopyButtonProps) {
  const [result, setResult] = useState('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setResult(t('คัดลอกแล้ว'))
    } catch {
      setResult(t('คัดลอกไม่ได้'))
    }
    setTimeout(() => setResult(''), 2000)
  }

  return (
    <button type="button" className="button copy-button" onClick={copy}>
      <span aria-live="polite">{result || 'Copy'}</span>
      <span className="visually-hidden"> {subject}</span>
    </button>
  )
}
