import type { ReactNode } from 'react'
import type { AgentLook } from '../data/agents'

interface Look {
  /** สีตัวจากสว่างไปเข้ม */
  shell: [string, string, string]
  /** หมวกแทนเสาอากาศ */
  hat?: ReactNode
  /** ชุดทับลำตัว */
  outfit?: ReactNode
  /** ของที่สวมบนหัว อยู่หลังใบหน้า */
  headwear?: ReactNode
  /** ของบนใบหน้า ขยับตามหน้า */
  face?: ReactNode
  /** หูฟังและไมค์ อยู่หน้าใบหน้าและหันตามหัว */
  earpiece?: ReactNode
  /** ของที่ถือหรือวางข้างตัว */
  held?: ReactNode
}

const NAVY = '#152f4b'

export const DEFAULT_SHELL: Look['shell'] = ['#8be6ff', '#1cc3ff', '#1492dc']

/** เครื่องแต่งกายของหุ่นยนต์ตามหน้าที่ รูปทรงใหญ่พอให้แยกออกแม้เป็นรูปเล็ก */
export const ROBOT_LOOKS: Record<AgentLook, Look> = {
  // พนักงานต้อนรับ ถือปฏิทินนัด
  appointment: {
    shell: DEFAULT_SHELL,
    hat: (
      <g>
        <path d="M49 34L55 6q25-9 50 0l6 28q-31-10-62 0z" fill={NAVY} />
        <path d="M49 35l2.5-12q28.5-9 57 0L111 35q-31-11-62 0z" fill="#ffc94d" />
        <circle cx="80" cy="4" r="4" fill="#ffc94d" />
      </g>
    ),
    held: (
      <g>
        <rect x="51" y="141" width="58" height="42" rx="7" fill="#ffffff" stroke={NAVY} strokeWidth="3" />
        <path d="M52.5 153v-5a5.5 5.5 0 0 1 5.5-5.500h44a5.5 5.5 0 0 1 5.5 5.500v5z" fill="#f0556b" />
        <path d="M66 137v9M94 137v9" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
        <path d="M69 166l8 8 15-15" fill="none" stroke="#0f9f78" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  },
  // เซลส์ใส่สูทผูกไท แว่นกลม มีกระเป๋าเอกสาร
  sales: {
    shell: ['#d9ccff', '#a78bfa', '#6d4fd8'],
    outfit: (
      <g>
        <path d="M80 130c19 0 28 13 28 27 0 14-11 21-28 21s-28-7-28-21c0-14 9-27 28-27z" fill={NAVY} />
        <path d="M63 136l17 34 17-34z" fill="#ffffff" />
        <path d="M75 140h10l-2 7 5 16-8 9-8-9 5-16z" fill="#f0556b" />
      </g>
    ),
    face: (
      <g fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round">
        <circle cx="54" cy="87" r="22" fill="#ffffff" fillOpacity="0.18" />
        <circle cx="106" cy="87" r="22" fill="#ffffff" fillOpacity="0.18" />
        <path d="M76 84q4-4 8 0M32 82l-9-4M128 82l9-4" />
      </g>
    ),
    held: (
      <g>
        <path d="M27 162v-5q0-4 4-4h10q4 0 4 4v5" fill="none" stroke="#7a4a1f" strokeWidth="4" />
        <rect x="14" y="161" width="44" height="29" rx="6" fill="#b9753a" />
        <path d="M14 173h44" stroke="#7a4a1f" strokeWidth="3" />
        <rect x="31" y="169" width="10" height="8" rx="2" fill="#ffc94d" />
      </g>
    ),
  },
  // เจ้าหน้าที่คอลเซ็นเตอร์ หูฟังใหญ่พร้อมไมค์
  service: {
    shell: ['#a9d4ff', '#4a9df5', '#1f62c4'],
    outfit: (
      <g>
        <path d="M80 130c19 0 28 13 28 27 0 14-11 21-28 21s-28-7-28-21c0-14 9-27 28-27z" fill="#0f9f78" />
        <path d="M66 134l14 16 14-16z" fill="#ffffff" />
        <rect x="85" y="157" width="15" height="10" rx="2.5" fill="#ffffff" />
      </g>
    ),
    headwear: <path d="M11 84C11 2 149 2 149 84" fill="none" stroke={NAVY} strokeWidth="11" />,
    earpiece: (
      <g>
        <rect x="0" y="66" width="25" height="46" rx="12" fill={NAVY} />
        <rect x="135" y="66" width="25" height="46" rx="12" fill={NAVY} />
        <rect x="6" y="77" width="9" height="24" rx="4.5" fill="#0f9f78" />
        <rect x="145" y="77" width="9" height="24" rx="4.5" fill="#0f9f78" />
        <path d="M13 108q3 20 34 20" fill="none" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
        <rect x="42" y="120" width="21" height="14" rx="7" fill={NAVY} />
      </g>
    ),
  },
  // คนเก็บข้อมูล หมวกแก๊ปกับแผ่นจด
  survey: {
    shell: ['#ffe5ad', '#ffb938', '#dd8512'],
    hat: (
      <g>
        <path d="M34 40Q38 3 80 3t46 37q-46-15-92 0z" fill="#0f9f78" />
        <path d="M30 42q50-22 100 0 8 4 14 11Q80 27 24 52q0-7 6-10z" fill="#0a7558" />
        <circle cx="80" cy="4" r="4" fill="#0a7558" />
      </g>
    ),
    held: (
      <g>
        <rect x="53" y="139" width="54" height="46" rx="6" fill="#a8692f" />
        <rect x="58" y="146" width="44" height="35" rx="3" fill="#ffffff" />
        <rect x="69" y="135" width="22" height="10" rx="4" fill={NAVY} />
        <path d="M63 155l3 3 5-6M63 170l3 3 5-6" fill="none" stroke="#0f9f78" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M77 156h20M77 171h20" stroke="#8fa6bd" strokeWidth="4" strokeLinecap="round" />
      </g>
    ),
  },
}
