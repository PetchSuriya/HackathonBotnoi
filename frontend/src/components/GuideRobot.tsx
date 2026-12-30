import type { ReactNode } from 'react'

export type GuidePose = 'greet' | 'customer' | 'agent' | 'cheer'

/** ของที่หุ่นยนต์ถือหรือมีรอบตัวในแต่ละท่า */
const PROPS: Record<GuidePose, ReactNode> = {
  // ป้ายชื่อ
  greet: (
    <g>
      <rect x="61" y="134" width="38" height="22" rx="5" fill="#ffffff" stroke="#0b76be" strokeWidth="2.5" />
      <path d="M68 142h24M68 149h15" stroke="#0b76be" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  // เอกสารที่กำลังอ่าน
  customer: (
    <g>
      <path d="M46 130q18-7 34 3q16-10 34-3v36q-18-7-34 3q-16-10-34-3z" fill="#ffffff" stroke="#0b76be" strokeWidth="3" strokeLinejoin="round" />
      <path d="M80 133v36M55 140q9-2 17 2M55 149q9-2 17 2M88 142q8-4 17-2M88 151q8-4 17-2" fill="none" stroke="#7fb6dc" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  // เสียงที่ออกจากไมค์
  agent: (
    <g className="guide-sound" fill="none" stroke="#0b76be" strokeWidth="4" strokeLinecap="round">
      <path d="M18 100q-7 7-4 16" />
      <path d="M7 94q-12 13-5 29" />
    </g>
  ),
  // ประกายดีใจ
  cheer: (
    <g className="guide-sparks" fill="#0b76be">
      <path d="M14 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
      <path d="M146 8l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
    </g>
  ),
}

/** หุ่นยนต์คอลเซ็นเตอร์ในส่วน 4 ขั้น คนละตัวกับ MiniRobot แต่ใช้ class การขยับชุดเดียวกัน */
export function GuideRobot({ pose }: { pose: GuidePose }) {
  return (
    <svg className="robot" viewBox="0 0 160 200" aria-hidden="true">
      <defs>
        <radialGradient id="guide-shell" cx="0.35" cy="0.2" r="0.95">
          <stop offset="0.35" stopColor="#ffffff" />
          <stop offset="1" stopColor="#a9cbe4" />
        </radialGradient>
        <linearGradient id="guide-visor" x1="0.2" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#2b5480" />
          <stop offset="0.5" stopColor="#152f4b" />
          <stop offset="1" stopColor="#0b1d31" />
        </linearGradient>
        <radialGradient id="guide-blue" cx="0.35" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#4bb4f2" />
          <stop offset="1" stopColor="#0b5f9c" />
        </radialGradient>
        <radialGradient id="guide-glow">
          <stop offset="0" stopColor="#21c7e8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#21c7e8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ลอยอยู่บนแสง ไม่มีขา */}
      <ellipse className="guide-glow" cx="80" cy="190" rx="40" ry="9" fill="url(#guide-glow)" />
      <g className="robot-float">
        <path d="M66 172h28l-7 9H73z" fill="url(#guide-blue)" />
        <path d="M80 108c25 0 36 12 36 28 0 21-15 38-36 38s-36-17-36-38c0-16 11-28 36-28z" fill="url(#guide-shell)" />
        <circle className="robot-heart" cx="80" cy="145" r="7" fill="#21c7e8" />
        {pose !== 'agent' && pose !== 'cheer' && PROPS[pose]}
        <rect className="robot-arm" x="31" y="122" width="16" height="34" rx="8" fill="url(#guide-blue)" />
        <rect className="robot-arm wave" x="113" y="122" width="16" height="34" rx="8" fill="url(#guide-blue)" />

        <g className="robot-head">
          <path d="M22 66a58 56 0 0 1 116 0" fill="none" stroke="#0b5f9c" strokeWidth="8" />
          <ellipse cx="80" cy="67" rx="54" ry="48" fill="url(#guide-shell)" />
          <rect x="13" y="50" width="20" height="36" rx="10" fill="url(#guide-blue)" />
          <rect x="127" y="50" width="20" height="36" rx="10" fill="url(#guide-blue)" />
          <g className="robot-face">
            <rect x="35" y="40" width="90" height="56" rx="28" fill="url(#guide-visor)" />
            <path d="M49 52q7-6 18-6" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.35" />
            <g className="robot-eyes">
              <g className="robot-blink" fill="#5fe3fb">
                <rect x="55" y="56" width="11" height="19" rx="5.5" />
                <rect x="94" y="56" width="11" height="19" rx="5.5" />
              </g>
            </g>
            <path className="robot-happy" d="M51 70q9-14 18 0M91 70q9-14 18 0" fill="none" stroke="#5fe3fb" strokeWidth="5" strokeLinecap="round" />
            <path className="robot-smile" d="M73 81q7 6 14 0" fill="none" stroke="#5fe3fb" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse className="robot-mouth" cx="80" cy="83" rx="7" ry="5" fill="#5fe3fb" />
          </g>
          {/* ไมค์ของหูฟัง */}
          <path d="M23 84q2 24 30 25" fill="none" stroke="#0b5f9c" strokeWidth="4" strokeLinecap="round" />
          <circle className="robot-antenna" cx="56" cy="109" r="6.5" fill="url(#guide-blue)" />
        </g>
        {(pose === 'agent' || pose === 'cheer') && PROPS[pose]}
      </g>
    </svg>
  )
}
