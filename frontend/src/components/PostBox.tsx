import type { CSSProperties } from 'react'
import { RobotFigure } from './MiniRobot'

const LETTERS_SHOWN = 3

/** ตู้จดหมายกับน้องบอท ธงยกขึ้นและมีซองโผล่เมื่อยังมีเรื่องที่ไม่ได้อ่าน */
export function PostBox({ unread }: { unread: number }) {
  return (
    <div className={unread ? 'post-scene' : 'post-scene cheer'} aria-hidden="true">
      <i className="post-cloud" />
      <i className="post-cloud far" />
      <div className="post-hill" />
      <div className="post-robot">
        <RobotFigure />
      </div>
      <div className={unread ? 'post-box waiting' : 'post-box'}>
        {Array.from({ length: Math.min(unread, LETTERS_SHOWN) }, (_, index) => (
          <i key={index} className="post-letter" style={{ '--index': index } as CSSProperties} />
        ))}
        <svg viewBox="0 0 220 300">
          <path d="M98 170h24v122H98z" fill="#8a6a4f" />
          <path d="M98 170h9v122h-9z" fill="#a78468" />
          <path d="M22 178V88a50 50 0 0 1 50-50h84a50 50 0 0 1 50 50v90z" fill="#0b5f9c" />
          <path d="M14 178V88a50 50 0 0 1 100 0v90z" fill="#159ce9" />
          <path d="M26 166V88a38 38 0 0 1 76 0v78z" fill="#eaf7ff" />
          <path d="M40 92h48" stroke="#0b5f9c" strokeWidth="7" strokeLinecap="round" />
          <path d="M44 112h40v28H44zM44 112l20 16 20-16" fill="#ffffff" stroke="#159ce9" strokeWidth="4" strokeLinejoin="round" />
          <path d="M10 176h200v10H10z" fill="#095a90" />
          <g className="post-flag">
            <path d="M164 128V62" stroke="#fff6dd" strokeWidth="8" strokeLinecap="round" />
            <path d="M164 60h36v26h-36z" fill="#ffb84d" />
          </g>
          <circle cx="164" cy="128" r="8" fill="#fff6dd" />
        </svg>
      </div>
    </div>
  )
}
