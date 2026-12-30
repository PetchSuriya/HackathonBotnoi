import { useRef, useState } from 'react'
import { MAX_PHOTO_MB, PHOTO_TYPES, readPhoto } from '../data/photo'

interface PhotoPickerProps {
  /** รูปที่ใช้อยู่ ว่างคือใช้ตัวอักษร */
  photo: string
  onChange: (photo: string) => void
}

/** เลือกรูปโปรไฟล์จากเครื่อง ตัวอย่างขึ้นที่บัตร รูปไม่ถูกส่งออกไปไหน */
export function PhotoPicker({ photo, onChange }: PhotoPickerProps) {
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const pick = async (file?: File) => {
    if (!file) return
    setError('')
    setReading(true)
    const result = await readPhoto(file)
    setReading(false)
    if (result.photo) onChange(result.photo)
    else setError(result.error)
  }

  return (
    <div className="photo-picker" role="group" aria-labelledby="photo-label">
      <p id="photo-label">รูปโปรไฟล์</p>
      <div className="row">
        <label className="button">
          <input
            ref={input}
            type="file"
            className="visually-hidden"
            accept={PHOTO_TYPES.join(',')}
            aria-describedby="photo-hint photo-error"
            onChange={(event) => {
              pick(event.target.files?.[0])
              // ล้างค่า เพื่อให้เลือกไฟล์เดิมซ้ำได้
              event.target.value = ''
            }}
          />
          {reading ? 'กำลังเปิดรูป…' : photo ? 'เปลี่ยนรูป' : 'เลือกรูป'}
        </label>
        {photo && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              onChange('')
              setError('')
              // ปุ่มนี้หายไปแล้ว ย้ายโฟกัสไปที่ปุ่มเลือกรูป
              input.current?.focus()
            }}
          >
            ลบรูป ใช้ตัวอักษรแทน
          </button>
        )}
      </div>
      <p id="photo-hint" className="muted">
        JPG, PNG หรือ WebP ไม่เกิน {MAX_PHOTO_MB} MB ระบบตัดเป็นวงกลมให้
      </p>
      <p id="photo-error" className="field-error" role="alert">
        {error}
      </p>
    </div>
  )
}
