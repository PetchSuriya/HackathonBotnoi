import { useEffect, useEffectEvent, useRef, useState } from 'react'

/** เป็นจริงเมื่อเลื่อนมาถึงครั้งแรก และค้างไว้ ภาพจำลองจึงเล่นแค่รอบเดียว */
export function useSeen<T extends HTMLElement>(threshold = 0.4) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        observer.disconnect()
      },
      { threshold },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [threshold])

  return { ref, seen }
}

const COUNT_TIME = 900

/** ไล่ตัวเลขจากค่าที่แสดงอยู่ไปค่าใหม่ คืนค่าจำนวนเต็ม */
export function useCountUp(target: number) {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [shown, setShown] = useState(0)
  const latest = useRef(0)

  useEffect(() => {
    if (reduced) return
    const from = latest.current
    let start = 0
    let frame = requestAnimationFrame(function step(now) {
      start ||= now
      const progress = Math.min(1, (now - start) / COUNT_TIME)
      latest.current = Math.round(from + (target - from) * (1 - (1 - progress) ** 3))
      setShown(latest.current)
      if (progress < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [target, reduced])

  return reduced ? target : shown
}

/** เป็นจริงเฉพาะตอนที่อยู่ในจอ ใช้พักสิ่งที่เล่นวนเมื่อเลื่อนพ้นไป */
export function useInView<T extends HTMLElement>(threshold = 0.4) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [threshold])

  return { ref, inView }
}

/** ตำแหน่งของแต่ละแท่ง เป็นสัดส่วน 0–1 ของกรอบ */
export interface Anchor {
  x: number
  y: number
}

/**
 * แท่งเสียงที่อยู่ใกล้เมาส์สูงขึ้น โดยใส่ค่า --near (0–1) ให้ลูกแต่ละตัวของกรอบ
 * แก้ style ตรง ๆ เพื่อไม่ต้อง render ใหม่ทุกครั้งที่เมาส์ขยับ
 */
export function useNearPointer<T extends HTMLElement>(anchors: Anchor[], radius: number) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const box = ref.current
    const area = box?.closest('section')
    if (!box || !area || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bars = [...box.children] as HTMLElement[]
    let frame = 0

    const update = (pointer: { x: number; y: number } | null) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const { left, top, width, height } = box.getBoundingClientRect()
        bars.forEach((bar, index) => {
          const { x, y } = anchors[index]
          const distance = pointer ? Math.hypot(left + x * width - pointer.x, top + y * height - pointer.y) : radius
          bar.style.setProperty('--near', (Math.max(0, 1 - distance / radius) ** 2).toFixed(3))
        })
      })
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') update({ x: event.clientX, y: event.clientY })
    }
    const onLeave = () => update(null)

    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', onLeave)
    }
  }, [anchors, radius])

  return ref
}

/** ระยะเลื่อนทั้งหมดระหว่างที่ถูกตรึง และระยะที่เลื่อนมาแล้ว */
function measureTrack(track: HTMLElement | null) {
  const pin = track?.firstElementChild
  if (!track || !pin) return null
  const padding = parseFloat(getComputedStyle(track).paddingTop)
  return {
    distance: track.offsetHeight - padding - pin.clientHeight,
    passed: parseFloat(getComputedStyle(pin).top) - track.getBoundingClientRect().top - padding,
  }
}

/**
 * ตรึงกรอบลูกไว้กับจอ แล้วแบ่งระยะเลื่อนของกรอบนอกเป็น count ขั้น
 * ใส่ --progress (0–1) ของขั้นปัจจุบัน และ --pin-height ไว้ที่กรอบนอก ระยะเลื่อนกำหนดใน index.css
 * จอที่ไม่ตรง query จะไม่ตรึง เพราะเนื้อหาสูงเกินจอ
 */
export function useScrollSteps(count: number, query: string, onStep: (index: number) => void) {
  const ref = useRef<HTMLDivElement>(null)
  const [pinned, setPinned] = useState(() => window.matchMedia(query).matches)
  const notify = useEffectEvent(onStep)

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setPinned(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])

  useEffect(() => {
    const track = ref.current
    const pin = track?.firstElementChild as HTMLElement | null | undefined
    if (!pinned || !track || !pin) return
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const size = measureTrack(track)
        if (!size) return
        const steps = Math.min(count, Math.max(0, (size.passed / size.distance) * count))
        const index = Math.min(count - 1, Math.floor(steps))
        track.style.setProperty('--progress', (steps - index).toFixed(3))
        notify(index)
      })
    }
    const observer = new ResizeObserver(() => {
      track.style.setProperty('--pin-height', `${pin.offsetHeight}px`)
      update()
    })
    observer.observe(pin)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [count, pinned])

  /** เลื่อนหน้าไปกลางช่วงของขั้นที่เลือก */
  const scrollToStep = (index: number) => {
    const size = measureTrack(ref.current)
    if (size) window.scrollBy({ top: ((index + 0.5) / count) * size.distance - size.passed })
  }

  return { ref, pinned, scrollToStep }
}

/** บอกทิศของเมาส์เทียบกับตัวเอง ผ่านค่า --look-x และ --look-y (-1 ถึง 1) */
export function useLookAtPointer<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const { left, top, width, height } = element.getBoundingClientRect()
        const x = event.clientX - left - width / 2
        const y = event.clientY - top - height / 2
        // ใกล้ตัวหันน้อย ไกลเกิน 300px หันสุด
        const reach = Math.max(300, Math.hypot(x, y))
        element.style.setProperty('--look-x', (x / reach).toFixed(3))
        element.style.setProperty('--look-y', (y / reach).toFixed(3))
      })
    }

    window.addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return ref
}

// ภาษาไทยไม่เว้นวรรคระหว่างคำ จึงให้เบราว์เซอร์ช่วยตัดคำ ข้อความอังกฤษก็ตัดได้ถูกด้วย
const segmenter = new Intl.Segmenter('th', { granularity: 'word' })
/** เว้นวรรคและเครื่องหมายติดไปกับคำก่อนหน้า ไม่นับเป็นคำแยก */
function splitWords(text: string) {
  const words: string[] = []
  for (const { segment, isWordLike } of segmenter.segment(text)) {
    if (isWordLike || !words.length) words.push(segment)
    else words[words.length - 1] += segment
  }
  return words
}

const WORD_TIME = 210
const TURN_PAUSE = 750

/** เล่นบทสนทนาทีละคำ position เป็น null เมื่อไม่ได้เล่น */
export function usePlayback(lines: string[]) {
  const [position, setPosition] = useState<{ line: number; words: number } | null>(null)

  useEffect(() => {
    if (!position) return
    const { line, words } = position
    const lineDone = words >= splitWords(lines[line]).length
    const next = !lineDone ? { line, words: words + 1 } : line + 1 < lines.length ? { line: line + 1, words: 0 } : null
    const timer = setTimeout(() => setPosition(next), lineDone || words === 0 ? TURN_PAUSE : WORD_TIME)
    return () => clearTimeout(timer)
  }, [lines, position])

  return {
    position,
    start: () => setPosition({ line: 0, words: 0 }),
    stop: () => setPosition(null),
    /** แยกข้อความเป็นส่วนที่พูดแล้วกับส่วนที่ยังไม่ถึง */
    split: (index: number) => {
      const words = splitWords(lines[index])
      const spoken = !position || index < position.line ? words.length : index > position.line ? 0 : position.words
      return { spoken: words.slice(0, spoken).join(''), rest: words.slice(spoken).join('') }
    },
  }
}
