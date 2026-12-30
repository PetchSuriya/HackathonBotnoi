import type { AgentLook } from '../data/agents'
import { useLookAtPointer } from './motion'
import { DEFAULT_SHELL, ROBOT_LOOKS } from './robotLooks'
import { t } from '../i18n'

/** ตัวหุ่นยนต์จากโลโก้แบบจิบิ หัวโต ตัวเล็ก ตากลมโต ใช้ทุกหน้าที่มีหุ่นยนต์ตัวนี้ ใส่ look เมื่อเป็น Agent ที่มีหน้าที่ */
export function RobotFigure({ look }: { look?: AgentLook }) {
  const style = look && ROBOT_LOOKS[look]
  const [light, middle, dark] = style?.shell ?? DEFAULT_SHELL
  // id ต้องต่างกันตามชุด ไม่งั้นทุกตัวในหน้าได้สีของตัวแรก
  const shellId = look ? `robot-shell-${look}` : 'robot-shell'
  const shell = `url(#${shellId})`
  return (
    <svg className="robot" viewBox="0 0 160 200" aria-hidden="true">
      <defs>
        <linearGradient id={shellId} x1="0.2" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.45" stopColor={middle} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id="robot-white" cx="0.4" cy="0.2" r="1">
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfe5f5" />
        </radialGradient>
        <radialGradient id="robot-ball" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#a5ecff" />
          <stop offset="0.5" stopColor="#00bfff" />
          <stop offset="1" stopColor="#0b86cf" />
        </radialGradient>
        {/* ตาไล่จากเข้มบนลงสว่างล่าง ให้ดูใสเป็นประกาย */}
        <linearGradient id="robot-eye" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.1" stopColor="#123a63" />
          <stop offset="0.6" stopColor="#0b7fc9" />
          <stop offset="1" stopColor="#4fdcff" />
        </linearGradient>
      </defs>

      <ellipse className="robot-shadow" cx="80" cy="193" rx="32" ry="5" />
      <g className="robot-float">
        <ellipse cx="67" cy="179" rx="13" ry="9" fill={shell} />
        <ellipse cx="93" cy="179" rx="13" ry="9" fill={shell} />
        <path d="M80 130c19 0 28 13 28 27 0 14-11 21-28 21s-28-7-28-21c0-14 9-27 28-27z" fill="url(#robot-white)" />
        {style?.outfit ?? <circle className="robot-heart" cx="80" cy="159" r="7" fill="url(#robot-ball)" />}

        <g className="robot-head">
          {!style?.hat && (
            <>
              <path d="M80 30q-1-8 3-13" fill="none" stroke={dark} strokeWidth="5" strokeLinecap="round" />
              <circle className="robot-antenna" cx="84" cy="12" r="9" fill="url(#robot-ball)" />
            </>
          )}
          <rect x="1" y="72" width="18" height="34" rx="9" fill={shell} />
          <rect x="141" y="72" width="18" height="34" rx="9" fill={shell} />
          <rect x="9" y="27" width="142" height="114" rx="54" fill={shell} />
          <path d="M33 52c8-10 18-15 32-16" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
          {style?.headwear}
          {style?.hat}
          <g className="robot-face">
            <rect x="21" y="50" width="118" height="80" rx="38" fill="url(#robot-white)" />
            <ellipse cx="37" cy="108" rx="9" ry="5.5" fill="#ff9fb8" opacity="0.65" />
            <ellipse cx="123" cy="108" rx="9" ry="5.5" fill="#ff9fb8" opacity="0.65" />
            <g className="robot-eyes">
              <g className="robot-blink">
                <ellipse cx="54" cy="87" rx="12.5" ry="16" fill="url(#robot-eye)" />
                <ellipse cx="106" cy="87" rx="12.5" ry="16" fill="url(#robot-eye)" />
                <circle cx="50" cy="80" r="5" fill="#ffffff" />
                <circle cx="102" cy="80" r="5" fill="#ffffff" />
                <circle cx="59" cy="94" r="2.6" fill="#ffffff" opacity="0.9" />
                <circle cx="111" cy="94" r="2.6" fill="#ffffff" opacity="0.9" />
              </g>
            </g>
            <path className="robot-happy" d="M42 93q12-18 24 0M94 93q12-18 24 0" fill="none" stroke="#0b7fc9" strokeWidth="6" strokeLinecap="round" />
            <path className="robot-smile" d="M73 107q7 7 14 0" fill="none" stroke="#0b6cab" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse className="robot-mouth" cx="80" cy="111" rx="7.5" ry="6.5" fill="#0b6cab" />
            {style?.face}
          </g>
          {style?.earpiece}
        </g>

        {style?.held}
        {/* แขนอยู่หน้าหัว ไม่งั้นหัวที่โตจะบังมือตอนโบก */}
        <rect className="robot-arm" x="42" y="140" width="15" height="28" rx="7.5" fill={shell} />
        <rect className="robot-arm wave" x="103" y="140" width="15" height="28" rx="7.5" fill={shell} />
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
      aria-label={speaker ? t('หยุดบทสนทนาตัวอย่าง') : t('ให้หุ่นยนต์เริ่มบทสนทนาตัวอย่าง')}
      onClick={onClick}
    >
      <RobotFigure />
    </button>
  )
}
