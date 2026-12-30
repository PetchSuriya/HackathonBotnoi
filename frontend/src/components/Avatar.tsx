import type { AvatarTone } from '../data/profile'

/** ตัวอักษรแรกของชื่อ ข้ามสระหน้าอย่าง ใ เ แ ที่อ่านเดี่ยว ๆ ไม่ได้ */
const getInitial = (name: string) => name.match(/[ก-ฮA-Za-z0-9]/)?.[0].toUpperCase() ?? '?'

export function Avatar({ name, tone }: { name: string; tone: AvatarTone }) {
  return (
    <span className={`avatar tone-${tone}`} aria-hidden="true">
      {getInitial(name)}
    </span>
  )
}
