import { formatSize } from '../data/knowledge'
import type { KnowledgeFile } from '../data/knowledge'

const getType = (name: string) => name.slice(name.lastIndexOf('.') + 1).toLowerCase()

interface FilePagesProps {
  files: KnowledgeFile[]
  onDelete: (file: KnowledgeFile) => void
}

/** ไฟล์ในชุดเป็นแผ่นกระดาษ ไฟล์ที่ยังอ่านไม่เสร็จมีแถบวิ่งผ่าน */
export function FilePages({ files, onDelete }: FilePagesProps) {
  return (
    <ul className="pages">
      {files.map((file) => {
        const ready = file.status === 'พร้อมใช้'
        return (
          <li key={file.id} className={ready ? 'page' : 'page reading'}>
            <span className={`page-type ${getType(file.name)}`}>{getType(file.name)}</span>
            <h3>{file.name}</h3>
            <p className="muted">{formatSize(file.size)}</p>
            <div className="page-foot">
              <span className={`result ${ready ? 'success' : 'draft'}`}>
                <i />
                {ready ? file.status : 'กำลังอ่าน'}
              </span>
              <button type="button" className="text-button" aria-label={`ลบ ${file.name}`} onClick={() => onDelete(file)}>
                ลบ
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
