/** ระบายคำที่ค้นหาในข้อความ */
export function Highlight({ text, query }: { text: string; query: string }) {
  const word = query.trim().toLowerCase()
  const start = word ? text.toLowerCase().indexOf(word) : -1
  if (start < 0) return text
  const end = start + word.length
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      <Highlight text={text.slice(end)} query={query} />
    </>
  )
}
