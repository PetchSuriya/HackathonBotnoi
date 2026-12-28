import { useState } from 'react'
import type { DragEvent } from 'react'
import { FILE_TYPES, FILE_TYPES_LABEL } from '../data/knowledge'

interface FileDropProps {
  types?: string[]
  hint?: string
  multiple?: boolean
  onFiles: (files: File[]) => void
}

/** ลากไฟล์มาวาง หรือกดเพื่อเลือกไฟล์ */
export function FileDrop({ types = FILE_TYPES, hint = `${FILE_TYPES_LABEL} ไฟล์ละไม่เกิน 10 MB`, multiple = true, onFiles }: FileDropProps) {
  const [over, setOver] = useState(false)

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setOver(false)
    onFiles([...event.dataTransfer.files])
  }

  return (
    <label
      className={over ? 'file-drop over' : 'file-drop'}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
    >
      <input
        type="file"
        className="visually-hidden"
        multiple={multiple}
        accept={types.join(',')}
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])])
          // ล้างค่า เพื่อให้เลือกไฟล์เดิมซ้ำได้
          event.target.value = ''
        }}
      />
      <span>
        ลากไฟล์มาวาง หรือ <strong>เลือกไฟล์</strong>
      </span>
      <span className="muted">{hint}</span>
    </label>
  )
}
