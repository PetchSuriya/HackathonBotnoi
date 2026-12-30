import type { Mode } from './Sidebar'

/** หน้าที่ใช้ร่วมกันทั้ง Voice และ Chat จำโหมดที่มาจากลิงก์ เมนูจะได้ไม่สลับเอง */
export const getLinkedMode = (): Mode => (new URLSearchParams(window.location.search).get('mode') === 'chat' ? 'chat' : 'voice')
