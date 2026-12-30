import { DEMO_ACCOUNT } from '../data/content'
import type { Member } from '../data/members'
import { loadProfile } from '../data/profile'
import type { AvatarTone } from '../data/profile'

/** มีเฉพาะรูปของเจ้าของบัญชี */
export const getPhoto = ({ email }: Member) => (email === DEMO_ACCOUNT.email ? loadProfile().photo : '')

/** สีของเจ้าของบัญชีมาจากหน้าโปรไฟล์ คนอื่นตามบทบาท */
export const getTone = ({ email, role }: Member): AvatarTone => (email === DEMO_ACCOUNT.email ? loadProfile().tone : role === 'Admin' ? 'violet' : 'green')
