/** กล่องแทนรูปภาพ เปลี่ยนเป็น <img> เมื่อมีภาพจริง */
export function Placeholder({ label }: { label: string }) {
  return <div className="placeholder">[{label}]</div>
}
