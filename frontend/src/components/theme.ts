import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const root = document.documentElement
const getTheme = (): Theme => (root.dataset.theme === 'dark' ? 'dark' : 'light')

function setTheme(theme: Theme) {
  root.dataset.theme = theme
  root.style.colorScheme = theme
  try {
    localStorage.setItem('botnoi-theme', theme)
  } catch {
    // เบราว์เซอร์ปิดการเก็บข้อมูล เปลี่ยนได้เฉพาะหน้านี้
  }
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

/** โหมดสว่างหรือมืดของทั้งเว็บ ค่าเริ่มต้นมาจาก public/theme.js */
export const useTheme = () => [useSyncExternalStore(subscribe, getTheme), setTheme] as const
