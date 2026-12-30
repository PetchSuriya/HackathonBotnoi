import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { GUIDE_STEPS, getStepHref } from '../data/guide'
import { TOUR_STOPS, findVisibleTarget, getNextIndex, loadTour, saveTour, shouldInvite, startTour, stopInviting } from '../data/tour'
import type { Side } from '../data/tour'
import { t } from '../i18n'

const CHECK_TIME = 150
/** หาไม่เจอนานกว่านี้แปลว่าไม่ได้กำลังโหลด */
const LOST_TIME = 1500
const RING_GAP = 8
const BUBBLE_GAP = 16
const EDGE = 12
/** แถบโลโก้ด้านบน และแถบบันทึกที่ลอยอยู่ด้านล่าง */
const TOP_BAR = 80
const BOTTOM_BAR = 140
/** รอให้หน้าขยับเสร็จก่อนดูอีกครั้งว่ายังเห็นเป้าหมาย */
const SETTLE_TIME = 350
const SIDES: Side[] = ['bottom', 'top', 'right', 'left']

/** วางกล่องข้างเป้าหมายด้านแรกที่ที่พอ ไม่พอเลยหรือ pinned ให้ชิดขอบล่างของจอ */
function placeBubble(target: DOMRect, bubble: HTMLElement, sides: Side[], pinned: boolean) {
  const { offsetWidth: width, offsetHeight: height } = bubble
  const gap = RING_GAP + BUBBLE_GAP
  const maxX = document.documentElement.clientWidth - width - EDGE
  const maxY = window.innerHeight - height - EDGE
  const clamp = (value: number, max: number) => Math.max(EDGE, Math.min(value, max))
  const middleX = target.left + target.width / 2
  const middleY = target.top + target.height / 2
  const spots: Record<Side, { x: number; y: number; fits: boolean }> = {
    bottom: { x: clamp(middleX - width / 2, maxX), y: clamp(target.bottom + gap, maxY), fits: target.bottom + gap <= maxY },
    top: { x: clamp(middleX - width / 2, maxX), y: clamp(target.top - gap - height, maxY), fits: target.top - gap - height >= EDGE },
    right: { x: target.right + gap, y: clamp(middleY - height / 2, maxY), fits: target.right + gap <= maxX },
    left: { x: target.left - gap - width, y: clamp(middleY - height / 2, maxY), fits: target.left - gap - width >= EDGE },
  }
  const side = pinned ? undefined : [...sides, ...SIDES].find((item) => spots[item].fits)
  const { x, y } = side ? spots[side] : { x: clamp(middleX - width / 2, maxX), y: maxY }
  bubble.style.translate = `${Math.round(x)}px ${Math.round(y)}px`
  bubble.dataset.side = side ?? 'none'
  bubble.style.setProperty('--arrow-x', `${Math.max(20, Math.min(middleX - x, width - 20))}px`)
  bubble.style.setProperty('--arrow-y', `${Math.max(20, Math.min(middleY - y, height - 20))}px`)
}

/** ชี้ปุ่มจริงทีละจุดพร้อมบอกว่าต้องทำอะไร ทำแล้วไปจุดถัดไปเอง ไม่ขวางการกดส่วนอื่นของหน้า */
export function Tour() {
  const [tour, setTour] = useState(loadTour)
  const [inviting, setInviting] = useState(() => !tour && shouldInvite())
  const [target, setTarget] = useState<HTMLElement | null>(null)
  const [lost, setLost] = useState(false)
  const missingSince = useRef(0)
  const layer = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)

  const finished = tour?.index === TOUR_STOPS.length
  const stop = tour ? TOUR_STOPS[tour.index] : undefined
  const here = stop?.page === window.location.pathname
  // เปิดหน้าต่างไว้แล้วปิดไป ให้ชี้ปุ่มเปิดอีกครั้ง
  const opener = stop?.opener && target?.dataset.tour === stop.opener ? TOUR_STOPS.find((item) => item.target === stop.opener) : undefined
  const shown = opener ?? stop
  const running = Boolean(tour) || inviting

  const goTo = (index: number) => {
    if (!tour) return
    const next = { ...tour, index }
    saveTour(next)
    setTour(next)
    setLost(false)
    missingSince.current = 0
  }

  const close = () => {
    saveTour(null)
    stopInviting()
    setTour(null)
    setInviting(false)
  }

  const check = useEffectEvent(() => {
    if (finished) return
    if (stop?.done && !(stop.finishes && tour?.known.includes(stop.step)) && stop.done()) {
      goTo(getNextIndex(tour!.index))
      return
    }
    const name = inviting ? 'start-tour' : here ? stop!.target : ''
    let found = name ? findVisibleTarget(name) : null
    const dialog = document.querySelector<HTMLElement>('dialog[open]')
    if (!found && stop?.opener && here) found = findVisibleTarget(stop.opener)
    // มีหน้าต่างอื่นเปิดทับอยู่ ผู้ใช้กำลังทำอย่างอื่น
    if (found && dialog && !dialog.contains(found)) found = null
    setTarget(found)
    if (found || dialog || !name) missingSince.current = 0
    else missingSince.current ||= Date.now()
    setLost(missingSince.current > 0 && Date.now() - missingSince.current > LOST_TIME)
  })

  useEffect(() => {
    if (!running) return
    const first = requestAnimationFrame(check)
    const timer = setInterval(check, CHECK_TIME)
    return () => {
      cancelAnimationFrame(first)
      clearInterval(timer)
    }
  }, [running])

  const floating = !inviting && (finished || (Boolean(tour) && !here) || lost)
  const visible = running && (floating || Boolean(target))
  // หน้าต่างแบบ modal ทำให้ทุกอย่างข้างนอกกดไม่ได้ จึงต้องไปอยู่ข้างในด้วย
  const host = (!floating && target?.closest('dialog')) || document.body

  // popover อยู่ชั้นบนสุด จึงไม่ถูกหน้าต่างบังหรือตัดขอบ
  useLayoutEffect(() => {
    if (visible) layer.current?.showPopover()
  }, [visible, host])

  // เลื่อนไปหาเป้าหมาย แล้วตามตำแหน่งไปตลอดแม้หน้าเลื่อนหรือเปลี่ยนขนาด
  useLayoutEffect(() => {
    if (!visible || floating || !target) return
    const reveal = () => {
      const { top, bottom } = target.getBoundingClientRect()
      const barHeight = target.closest('.save-bar') ? 0 : BOTTOM_BAR
      if (top < TOP_BAR || bottom > window.innerHeight - barHeight) target.scrollIntoView({ block: 'center' })
    }
    reveal()
    const settle = setTimeout(reveal, SETTLE_TIME)
    // หน้าต่างบนจอเล็กเต็มจอ กล่องที่ตามเป้าหมายจะบังปุ่มท้ายหน้าต่าง
    const isTight = host !== document.body && window.innerWidth <= 720
    let frame = 0
    const follow = () => {
      const rect = target.getBoundingClientRect()
      if (ring.current && bubble.current && rect.width) {
        ring.current.style.translate = `${rect.left - RING_GAP}px ${rect.top - RING_GAP}px`
        ring.current.style.width = `${rect.width + RING_GAP * 2}px`
        ring.current.style.height = `${rect.height + RING_GAP * 2}px`
        placeBubble(rect, bubble.current, shown?.sides ?? SIDES, isTight)
      }
      frame = requestAnimationFrame(follow)
    }
    follow()
    return () => {
      clearTimeout(settle)
      cancelAnimationFrame(frame)
    }
  }, [visible, floating, target, host, shown])

  if (!visible) return null

  const stepIndex = GUIDE_STEPS.findIndex((step) => step.id === stop?.step)
  const step = GUIDE_STEPS[stepIndex]
  const previous = tour && !opener ? TOUR_STOPS[tour.index - 1] : undefined
  const canGoBack = previous && !previous.done && previous.step === stop?.step && !floating
  const mustDo = Boolean(shown?.done) && !(shown?.finishes && tour?.known.includes(shown.step))

  return createPortal(
    <div ref={layer} popover="manual" className="tour">
      {!floating && <div ref={ring} key={target?.dataset.tour} className="tour-ring" aria-hidden="true" />}
      <div ref={bubble} className={floating ? 'tour-bubble floating' : 'tour-bubble'} role="region" aria-label={t('คู่มือพาทำ')}>
        <div aria-live="polite">
          <p className="tour-step">{finished ? t('ครบทุกขั้นแล้ว') : step ? t`ขั้น ${stepIndex + 1} จาก ${GUIDE_STEPS.length} · ${step.title}` : t('ยินดีต้อนรับ')}</p>
          <p className="tour-text">
            {inviting && t('เพิ่งเริ่มใช้งานใช่ไหม ให้เราพาทำทีละขั้นจนโทรสายแรกได้')}
            {finished && t('Agent พร้อมคุยกับลูกค้าแล้ว ดูผลของทุกสายได้ที่ Dashboard')}
            {!finished && floating && step && t`ทำต่อที่หน้า ${step.page}`}
            {!floating && shown && (
              <>
                {shown.text} {shown.button && <b className="guide-key">{shown.button}</b>}
              </>
            )}
          </p>
        </div>
        <div className="tour-actions">
          <button type="button" className="text-button" onClick={close}>
            {inviting ? t('ไว้ทีหลัง') : finished ? t('ปิด') : t('จบคู่มือ')}
          </button>
          {canGoBack && (
            <button type="button" className="text-button" onClick={() => goTo(tour!.index - 1)}>
              {t('ย้อนกลับ')}
            </button>
          )}
          {inviting && (
            <button type="button" className="button primary" onClick={() => startTour()}>
              {t('เริ่มเลย')}
            </button>
          )}
          {finished && (
            <a className="button primary" href="/dashboard.html" onClick={close}>
              {t('ไปหน้า Dashboard')}
            </a>
          )}
          {!finished && floating && step && (
            <a className="button primary" href={getStepHref(step)}>
              {t('ไปต่อ')}
            </a>
          )}
          {!floating && stop && !opener && (
            <button type="button" className={mustDo ? 'text-button' : 'button primary'} onClick={() => goTo(getNextIndex(tour!.index))}>
              {mustDo ? t('ข้าม') : t('ถัดไป')}
            </button>
          )}
        </div>
      </div>
    </div>,
    host,
  )
}
