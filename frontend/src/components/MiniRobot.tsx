import { useLookAtPointer } from './motion'

/** ตัวหุ่นยนต์จากโลโก้ ใช้ในหน้าแรกและหน้าเข้าสู่ระบบ */
export function RobotFigure() {
  return (
    <svg className="robot" viewBox="0 0 160 200" aria-hidden="true">
      <defs>
        <linearGradient id="robot-blue" x1="0.2" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#7ae0ff" />
          <stop offset="0.45" stopColor="#00bfff" />
          <stop offset="1" stopColor="#0b86cf" />
        </linearGradient>
        <radialGradient id="robot-white" cx="0.35" cy="0.2" r="1">
          <stop offset="0.3" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c3dff2" />
        </radialGradient>
        <radialGradient id="robot-ball" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#a5ecff" />
          <stop offset="0.5" stopColor="#00bfff" />
          <stop offset="1" stopColor="#0b86cf" />
        </radialGradient>
      </defs>

      <ellipse className="robot-shadow" cx="80" cy="192" rx="34" ry="5" />
      <g className="robot-float">
        <rect x="57" y="164" width="18" height="17" rx="8" fill="url(#robot-blue)" />
        <rect x="85" y="164" width="18" height="17" rx="8" fill="url(#robot-blue)" />
        <rect className="robot-arm" x="35" y="126" width="15" height="36" rx="7.5" fill="url(#robot-blue)" />
        <rect className="robot-arm wave" x="110" y="126" width="15" height="36" rx="7.5" fill="url(#robot-blue)" />
        <rect x="47" y="116" width="66" height="56" rx="25" fill="url(#robot-white)" />
        <circle className="robot-heart" cx="80" cy="146" r="8" fill="url(#robot-ball)" />

        <g className="robot-head">
          <path d="M80 18v20" stroke="#0b86cf" strokeWidth="5" />
          <circle className="robot-antenna" cx="80" cy="14" r="9" fill="url(#robot-ball)" />
          <rect x="8" y="62" width="14" height="30" rx="7" fill="url(#robot-blue)" />
          <rect x="138" y="62" width="14" height="30" rx="7" fill="url(#robot-blue)" />
          <rect x="17" y="31" width="126" height="92" rx="40" fill="url(#robot-blue)" />
          <path d="M36 50c7-9 16-12 28-12" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <g className="robot-face">
            <rect x="29" y="43" width="102" height="68" rx="28" fill="url(#robot-white)" />
            <g className="robot-eyes">
              <g className="robot-blink">
                <ellipse cx="55" cy="74" rx="8.5" ry="9.5" fill="url(#robot-ball)" />
                <ellipse cx="105" cy="74" rx="8.5" ry="9.5" fill="url(#robot-ball)" />
                <circle cx="52" cy="70" r="2.6" fill="#ffffff" />
                <circle cx="102" cy="70" r="2.6" fill="#ffffff" />
              </g>
            </g>
            <path className="robot-happy" d="M46 78q9-13 18 0M96 78q9-13 18 0" fill="none" stroke="#00a5e6" strokeWidth="5" strokeLinecap="round" />
            <path className="robot-smile" d="M72 90q8 7 16 0" fill="none" stroke="#0b86cf" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse className="robot-mouth" cx="80" cy="93" rx="8" ry="6" fill="#0b86cf" />
          </g>
        </g>
      </g>
    </svg>
  )
}

interface MiniRobotProps {
  /** ใครกำลังพูด ว่างคือยืนรอ */
  speaker: 'agent' | 'customer' | null
  onClick: () => void
}

/** หุ่นยนต์ตัวจิ๋วจากหน้าในโลโก้ มองตามเมาส์ ขยับตามคนพูด เชียร์เมื่อชี้ปุ่มข้างๆ กดเพื่อเริ่มหรือหยุดเดโม */
export function MiniRobot({ speaker, onClick }: MiniRobotProps) {
  const robot = useLookAtPointer<HTMLButtonElement>()
  return (
    <button
      ref={robot}
      type="button"
      className={speaker ? `mini-robot ${speaker}` : 'mini-robot'}
      aria-label={speaker ? 'หยุดบทสนทนาตัวอย่าง' : 'ให้หุ่นยนต์เริ่มบทสนทนาตัวอย่าง'}
      onClick={onClick}
    >
      <RobotFigure />
    </button>
  )
}
