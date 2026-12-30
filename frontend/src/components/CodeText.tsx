const TOKENS = /("(?:[^"\\]|\\.)*"|`[^`]*`)|\b(await|async|const|new|import|from|curl|fetch|print)\b/g

interface CodeTextProps {
  code: string
  /** ข้อความในเครื่องหมายคำพูดที่ต้องการเน้น */
  mark?: string
}

/** ใส่สีข้อความในเครื่องหมายคำพูดและคำสั่ง */
export function CodeText({ code, mark }: CodeTextProps) {
  return code.split(TOKENS).map((part, index) => {
    if (!part) return null
    const kind = index % 3
    return kind === 0 ? part : (
      <span key={index} className={kind === 1 ? 'code-string' : 'code-keyword'}>
        {mark && part === `"${mark}"` ? <mark>{part}</mark> : part}
      </span>
    )
  })
}
