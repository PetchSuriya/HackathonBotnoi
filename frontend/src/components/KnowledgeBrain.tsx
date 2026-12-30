import { useState } from 'react'
import { FILE_TYPES, FILE_TYPES_LABEL, getTone } from '../data/knowledge'
import type { KnowledgeSet } from '../data/knowledge'
import { NavIcon } from './Icons'
import { RobotFigure } from './MiniRobot'
import { useLookAtPointer } from './motion'
import { t } from '../i18n'

type Spot = [x: number, y: number]

/** ตำแหน่งกลางวงฝั่งซ้าย (% ของเวที) ตามจำนวนวงในฝั่งนั้น ฝั่งขวากลับด้านซ้ายขวา */
const SPOTS: Spot[][] = [
  [],
  [[23, 48]],
  [[26, 25], [16, 72]],
  [[26, 17], [12, 50], [26, 83]],
]
/** มากกว่านี้วางรอบตัวไม่พอ จึงเรียงเป็นแถวใต้หุ่นแทน */
const MAX_AROUND = 6
const HEAD: Spot = [50, 42]

/** สลับซ้ายขวาทีละวง */
function getSpot(index: number, count: number): Spot {
  const right = index % 2 === 1
  const inSide = right ? Math.floor(count / 2) : Math.ceil(count / 2)
  const [x, y] = SPOTS[inSide][Math.floor(index / 2)]
  return [right ? 100 - x : x, y]
}

interface KnowledgeBrainProps {
  sets: KnowledgeSet[]
  selected: KnowledgeSet
  /** ชื่อไฟล์ที่เพิ่งป้อน turn เปลี่ยนทุกครั้งเพื่อให้ท่าทางเล่นซ้ำ */
  fed: { turn: number; names: string[] }
  /** ไฟล์ที่เพิ่งป้อนยังอ่านไม่เสร็จ */
  busy: boolean
  /** มีไฟล์ที่เพิ่งป้อนแล้วใช้ไม่ได้ เหตุผลแสดงในกล่องด้านล่าง */
  rejected: boolean
  onSelect: (id: string) => void
  onFiles: (files: File[]) => void
}

/** หุ่นยนต์กับชุดความรู้ที่ลอยรอบหัว ลากไฟล์มาวางตรงไหนของเวทีก็ได้ ไฟล์จะเข้าไปในชุดที่เลือก */
export function KnowledgeBrain({ sets, selected, fed, busy, rejected, onSelect, onFiles }: KnowledgeBrainProps) {
  const robot = useLookAtPointer<HTMLDivElement>()
  const [over, setOver] = useState(false)
  const count = sets.length
  const around = count <= MAX_AROUND
  const spots = around ? Array.from({ length: count }, (_, index) => getSpot(index, count)) : []
  const place = (index: number) => (around ? { left: `${spots[index][0]}%`, top: `${spots[index][1]}%` } : undefined)

  const ready = selected.files.filter((file) => file.status === t('พร้อมใช้')).length
  const says = over
    ? t`อ้าม… ใส่ใน “${selected.name}” นะ`
    : rejected
      ? t('บางไฟล์อ่านไม่ได้ ดูเหตุผลด้านล่างนะ')
      : busy
        ? t('ขอบคุณค่ะ กำลังอ่านอยู่')
        : !selected.files.length
          ? t`“${selected.name}” ยังว่างอยู่ ป้อนไฟล์ให้หน่อย`
          : t`จำ “${selected.name}” ได้ ${ready} จาก ${selected.files.length} ไฟล์`

  return (
    <section
      className={`brain ${around ? 'around' : ''} ${over ? 'over' : ''}`}
      aria-label={t('ชุดความรู้ทั้งหมด')}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        onFiles([...event.dataTransfer.files])
      }}
    >
      <div className="brain-rings" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {around && (
        <svg className="brain-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {sets.map((set, index) => {
            const [x, y] = spots[index]
            return (
              <path
                key={set.id}
                className={`${getTone(set.id)} ${set === selected ? 'active' : ''}`}
                d={`M${x} ${y}Q${(x + HEAD[0]) / 2} ${y} ${HEAD[0]} ${HEAD[1]}`}
              />
            )
          })}
        </svg>
      )}

      <div className="brain-center">
        <p className="brain-says" role="status">
          {says}
        </p>
        <div ref={robot} className="brain-robot">
          <span key={fed.turn} className={over ? 'agent' : busy ? 'cheer' : ''}>
            <RobotFigure />
          </span>
          <div key={`files${fed.turn}`} aria-hidden="true">
            {fed.names.slice(0, 5).map((name) => (
              <span key={name} className="brain-food">
                {name}
              </span>
            ))}
          </div>
        </div>
        <label className="button primary brain-feed" data-tour="feed-file">
          <input
            type="file"
            className="visually-hidden"
            multiple
            accept={FILE_TYPES.join(',')}
            onChange={(event) => {
              onFiles([...(event.target.files ?? [])])
              // ล้างค่า เพื่อให้เลือกไฟล์เดิมซ้ำได้
              event.target.value = ''
            }}
          />
          <NavIcon name="up" />
          {t('ป้อนไฟล์')}
        </label>
        <p className="brain-hint">
          {t('หรือลากไฟล์มาวางที่หุ่น')}
          <br />
          {t`${FILE_TYPES_LABEL} ไฟล์ละไม่เกิน 10 MB`}
        </p>
      </div>

      <ul>
        {sets.map((set, index) => (
          <li key={set.id} style={place(index)}>
            <button type="button" className={`thought ${getTone(set.id)}`} aria-pressed={set === selected} onClick={() => onSelect(set.id)}>
              <strong>{set.name}</strong>
              <span>
                {set.files.length ? t`${set.files.length} ไฟล์` : t('ยังไม่มีไฟล์')}
                {!set.agents.length && t(' · ยังไม่มี Agent ใช้')}
              </span>
              <span className="thought-dots" aria-hidden="true">
                {set.files.slice(0, 8).map((file) => (
                  <i key={file.id} className={file.status === t('พร้อมใช้') ? undefined : 'reading'} />
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
