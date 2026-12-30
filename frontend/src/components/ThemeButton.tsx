import { NavIcon } from './Icons'
import { useTheme } from './theme'

/** ปุ่มสลับโหมดของหน้าที่ยังไม่เข้าสู่ระบบ หน้าอื่นเปลี่ยนที่โปรไฟล์ */
export function ThemeButton() {
  const [theme, setTheme] = useTheme()
  const label = theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'
  return (
    <button type="button" className="theme-button" aria-label={label} title={label} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      <NavIcon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}
