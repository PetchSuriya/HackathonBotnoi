import { useState } from 'react'
import { CONTACT_FILE_TYPES, SAMPLE_CONTACTS, readContactFile, readContacts } from '../data/campaigns'
import type { CampaignSettings, ContactCheck } from '../data/campaigns'
import { maskPhone } from '../data/outbound'
import { FileDrop } from './FileDrop'

const PREVIEW = 5

interface ContactsStepProps {
  settings: CampaignSettings
  onChange: (change: Partial<CampaignSettings>) => void
}

export function ContactsStep({ settings, onChange }: ContactsStepProps) {
  const [check, setCheck] = useState<ContactCheck | null>(null)
  const [pasted, setPasted] = useState('')
  const [error, setError] = useState('')
  const { contacts, consent } = settings

  const applyText = (text: string) => {
    const result = readContacts(text)
    if (!result.contacts.length) {
      setError('ไม่พบเบอร์โทรที่ใช้ได้ ตรวจว่ามีคอลัมน์เบอร์ไทย เช่น 0812345678')
      return
    }
    setError('')
    setCheck(result)
    onChange({ contacts: result.contacts, consent: false })
  }

  const handleFiles = async ([file]: File[]) => {
    if (!file) return
    const result = await readContactFile(file)
    if ('error' in result) setError(result.error)
    else applyText(result.text)
  }

  return (
    <>
      <h3>รายชื่อที่จะโทร</h3>
      <FileDrop types={[...CONTACT_FILE_TYPES, '.xlsx', '.xls']} hint="ไฟล์ CSV หรือ TXT ไม่เกิน 5 MB ต้องมีคอลัมน์เบอร์โทร" multiple={false} onFiles={handleFiles} />
      <p className="field-error" role="alert">
        {error}
      </p>
      <button type="button" className="text-button" onClick={() => applyText(SAMPLE_CONTACTS)}>
        ใช้รายชื่อตัวอย่าง
      </button>
      <details className="more-settings">
        <summary>หรือวางรายชื่อเอง</summary>
        <label className="field">
          หนึ่งบรรทัดต่อหนึ่งคน: เบอร์โทร, ชื่อ
          <textarea rows={5} placeholder={'0812345678, คุณสมชาย\n0898765432, คุณสมหญิง'} value={pasted} onChange={(event) => setPasted(event.target.value)} />
        </label>
        <button type="button" className="button" disabled={!pasted.trim()} onClick={() => applyText(pasted)}>
          ใช้รายชื่อนี้
        </button>
      </details>

      <div role="status">
        {contacts.length > 0 && (
          <p className="contact-count">
            <strong>พร้อมโทร {contacts.length.toLocaleString()} คน</strong>
            {check && check.duplicates > 0 && <span className="muted">ตัดเบอร์ซ้ำออก {check.duplicates.toLocaleString()} แถว</span>}
            {check && check.invalid.length > 0 && <span className="blocked-reason">เบอร์ใช้ไม่ได้ {check.invalid.length.toLocaleString()} แถว</span>}
          </p>
        )}
      </div>

      {contacts.length > 0 && (
        <>
          {check && check.invalid.length > 0 && (
            <ul className="invalid-rows">
              {check.invalid.slice(0, PREVIEW).map((item) => (
                <li key={item.row}>
                  แถว {item.row}: {item.text}
                </li>
              ))}
              {check.invalid.length > PREVIEW && <li>และอีก {(check.invalid.length - PREVIEW).toLocaleString()} แถว</li>}
            </ul>
          )}
          <table className="data-table contact-table">
            <caption>
              ตัวอย่าง {Math.min(PREVIEW, contacts.length)} จาก {contacts.length.toLocaleString()} คน
            </caption>
            <thead>
              <tr>
                <th scope="col">เบอร์โทร</th>
                <th scope="col">ชื่อ</th>
              </tr>
            </thead>
            <tbody>
              {contacts.slice(0, PREVIEW).map((contact) => (
                <tr key={contact.phone}>
                  <td>{maskPhone(contact.phone)}</td>
                  <td>{contact.name || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <label className="check">
            <input type="checkbox" checked={consent} onChange={(event) => onChange({ consent: event.target.checked })} />
            ทุกคนในรายชื่อนี้ยินยอมให้ติดต่อทางโทรศัพท์แล้ว
          </label>
        </>
      )}
    </>
  )
}
