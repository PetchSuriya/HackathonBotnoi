import type { ReactNode } from 'react'

const WAVE = [26, 54, 88, 62, 110, 74, 128, 92, 60, 104, 70, 42, 24]

// ภาพปกวาดด้วยโค้ด เปลี่ยนเป็น <img> เมื่อมีภาพจริง
const ART = {
  voice: (
    <>
      <circle className="cover-ring" cx="200" cy="120" r="96" />
      <circle className="cover-ring" cx="200" cy="120" r="138" />
      {WAVE.map((height, index) => (
        <rect key={index} className="cover-bar" x={101 + index * 16} y={120 - height / 2} width="8" height={height} rx="4" style={{ animationDelay: `${-index * 0.13}s` }} />
      ))}
    </>
  ),
  chat: (
    <>
      <g className="cover-float">
        <path d="M84 62h150a20 20 0 0120 20v42a20 20 0 01-20 20H118l-30 24v-24h-4a20 20 0 01-20-20V82a20 20 0 0120-20z" fill="#fff" />
        <circle cx="126" cy="103" r="8" />
        <circle cx="159" cy="103" r="8" />
        <circle cx="192" cy="103" r="8" />
      </g>
      <g className="cover-float late">
        <rect x="222" y="92" width="116" height="108" rx="26" fill="var(--text)" />
        <circle cx="280" cy="131" r="19" fill="#fff" />
        <path d="M244 186a36 30 0 0172 0z" fill="#fff" />
      </g>
    </>
  ),
  document: (
    <>
      <rect x="150" y="44" width="136" height="164" rx="14" fill="#fff" opacity="0.6" transform="rotate(9 218 126)" />
      <g className="cover-float">
        <rect x="118" y="36" width="140" height="172" rx="14" fill="#fff" />
        <path d="M140 68h60M140 92h96M140 144h96M140 168h70" stroke="var(--line)" strokeWidth="9" strokeLinecap="round" />
        <path className="cover-line" d="M140 118h96" stroke="var(--voice)" strokeWidth="13" strokeLinecap="round" />
      </g>
    </>
  ),
  code: (
    <>
      <rect x="72" y="48" width="256" height="148" rx="18" fill="var(--text)" />
      <path d="M140 92l-30 30 30 30M190 92l30 30-30 30" fill="none" stroke="var(--voice)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path className="cover-cursor" d="M246 154h42" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
    </>
  ),
} satisfies Record<string, ReactNode>

export type CoverArt = keyof typeof ART

export function NewsCover({ art }: { art: CoverArt }) {
  return (
    <svg className={`cover ${art}`} viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" fill="var(--brand)" aria-hidden="true">
      {ART[art]}
    </svg>
  )
}
