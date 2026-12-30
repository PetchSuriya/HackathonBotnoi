import type { AvatarTone } from '../data/profile'

/** ตัวอักษรแรกของชื่อ ข้ามสระหน้าอย่าง ใ เ แ ที่อ่านเดี่ยว ๆ ไม่ได้ */
const getInitial = (name: string) => name.match(/[ก-ฮA-Za-z0-9]/)?.[0].toUpperCase() ?? '?'

/** ใช้รูปถ้ามี ไม่มีจึงใช้ตัวอักษร */
export function Avatar({ name, tone, photo }: { name: string; tone: AvatarTone; photo?: string }) {
  return (
    <span className={`avatar tone-${tone}`} aria-hidden="true">
      {photo ? <img src={photo} alt="" /> : getInitial(name)}
    </span>
  )
}
