import type { CSSProperties, ReactNode } from 'react'

/** กันสาดลายทาง ชายโค้ง */
function Awning({ x, y, width, stripes }: { x: number; y: number; width: number; stripes: number }) {
  const step = width / stripes
  return Array.from({ length: stripes }, (_, index) => {
    const left = x + index * step
    return (
      <path
        key={index}
        className={index % 2 ? 'art-white' : 'art-main'}
        d={`M${left} ${y}h${step}v16a${step / 2} ${step / 2} 0 0 1-${step} 0z`}
      />
    )
  })
}

interface WindowsProps {
  x: number
  y: number
  columns: number
  rows: number
  gapX?: number
  gapY?: number
}

/** หน้าต่างเรียงเป็นตาราง ไฟติดทีละบานเมื่อชี้การ์ด */
function Windows({ x, y, columns, rows, gapX = 18, gapY = 19 }: WindowsProps) {
  return Array.from({ length: columns * rows }, (_, index) => (
    <rect
      key={index}
      className="art-window"
      style={{ '--index': index } as CSSProperties}
      x={x + (index % columns) * gapX}
      y={y + Math.floor(index / columns) * gapY}
      width="10"
      height="12"
      rx="2"
    />
  ))
}

const Tree = ({ x, size = 1 }: { x: number; size?: number }) => (
  <g transform={`translate(${x} 142) scale(${size})`}>
    <rect className="art-trunk" x="-2" y="-16" width="4" height="16" />
    <circle className="art-leaf" cy="-24" r="13" />
  </g>
)

const ART: Record<string, ReactNode> = {
  // รถเข็นขายของ
  lite: (
    <>
      <path className="art-pole" d="M91 62v44M149 62v44" />
      <Awning x={80} y={48} width={80} stripes={5} />
      <rect className="art-main" x="78" y="42" width="84" height="8" rx="4" />
      <circle className="art-dark" cx="98" cy="133" r="9" />
      <circle className="art-dark" cx="142" cy="133" r="9" />
      <circle className="art-white" cx="98" cy="133" r="3.5" />
      <circle className="art-white" cx="142" cy="133" r="3.5" />
      <path className="art-pole" d="M156 108l16-10" />
      <rect className="art-white" x="84" y="98" width="72" height="30" rx="5" />
      <rect className="art-soft" x="84" y="98" width="72" height="8" rx="4" />
      <circle className="art-warm" cx="102" cy="93" r="6" />
      <circle className="art-warm" cx="114" cy="93" r="6" />
      <rect className="art-main" x="128" y="84" width="14" height="14" rx="3" />
    </>
  ),
  // ร้านหนึ่งคูหา
  starter: (
    <>
      <Tree x={50} />
      <rect className="art-white" x="70" y="52" width="100" height="90" rx="4" />
      <rect className="art-main" x="84" y="30" width="72" height="20" rx="6" />
      <rect className="art-white" x="98" y="38" width="44" height="4" rx="2" />
      <Awning x={64} y={56} width={112} stripes={7} />
      <rect className="art-window" x="80" y="92" width="46" height="32" rx="4" />
      <rect className="art-main" x="136" y="92" width="24" height="50" rx="4" />
      <circle className="art-white" cx="142" cy="118" r="2" />
    </>
  ),
  // ออฟฟิศสามชั้น ชั้นล่างเป็นร้าน
  growth: (
    <>
      <Tree x={44} />
      <Tree x={196} size={0.85} />
      <rect className="art-main" x="62" y="20" width="116" height="10" rx="4" />
      <rect className="art-white" x="67" y="28" width="106" height="114" />
      <Windows x={78} y={37} columns={5} rows={2} gapX={18.5} gapY={20} />
      <Awning x={64} y={80} width={112} stripes={7} />
      <rect className="art-window" x="78" y="112" width="28" height="20" rx="3" />
      <rect className="art-main" x="112" y="108" width="18" height="34" rx="3" />
      <rect className="art-window" x="136" y="112" width="28" height="20" rx="3" />
    </>
  ),
  // กลุ่มตึกสูง
  enterprise: (
    <>
      <Tree x={24} size={0.85} />
      <Tree x={218} size={0.85} />
      <rect className="art-soft" x="40" y="62" width="50" height="80" rx="4" />
      <Windows x={51} y={74} columns={2} rows={3} />
      <rect className="art-soft" x="152" y="42" width="52" height="100" rx="4" />
      <Windows x={164} y={54} columns={2} rows={4} />
      <path className="art-pole" d="M121 14V2" />
      <rect className="art-main" x="82" y="10" width="78" height="12" rx="5" />
      <rect className="art-white" x="86" y="20" width="70" height="122" />
      <Windows x={98} y={30} columns={3} rows={4} />
      <rect className="art-main" x="108" y="112" width="26" height="30" rx="4" />
    </>
  ),
}

/** ภาพธุรกิจที่โตขึ้นตามแพ็กเกจ ให้เทียบกับของตัวเองได้ในแวบเดียว */
export function BusinessArt({ planId }: { planId: string }) {
  return (
    <svg className="business-art" viewBox="0 0 240 150" aria-hidden="true">
      <g className="art-build">{ART[planId]}</g>
      <rect className="art-ground" x="14" y="141" width="212" height="5" rx="2.5" />
    </svg>
  )
}
