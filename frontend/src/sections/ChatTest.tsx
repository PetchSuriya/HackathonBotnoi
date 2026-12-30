import { useEffect, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { AnswerDetails } from '../components/AnswerDetails'
import { PhoneFrame } from '../components/BotPhone'
import { NavIcon, ThumbIcon } from '../components/Icons'
import { ReadyMeter } from '../components/ReadyMeter'
import { GREETINGS, getBotColor, isLive, loadChatAgents } from '../data/chatbots'
import type { ChatAgent } from '../data/chatbots'
import { EMPTY_TEST, getReply, getTestQuestions, loadTests, saveTests } from '../data/chatTest'
import type { BotTest, Verdict } from '../data/chatTest'
import { askRealAgent, loadRealAgents } from '../data/realAgents'
import { useReloadOnReturn } from '../data/storage'

const REPLY_DELAY = 700

/** ชื่อ Agent จริงอาจซ้ำกับบอทจำลอง จึงแยกด้วยรหัส */
const getKey = (bot: ChatAgent) => bot.realId ?? bot.name

/** เลือกบอทจากลิงก์ ?agent= ที่มาจากหน้า Chatbots */
function getInitialBot(bots: ChatAgent[]) {
  const name = new URLSearchParams(window.location.search).get('agent')
  return (bots.find((bot) => bot.name === name) ?? bots[0]).name
}

/** ห้องซ้อมของบอท บอทจำลองตอบตามที่กำหนดไว้ ถ้ามี API key จะคุยกับ Agent จริงบน BOTNOI ได้ด้วย */
export function ChatTest() {
  useReloadOnReturn()
  const [mockBots] = useState(loadChatAgents)
  const [realBots, setRealBots] = useState<ChatAgent[]>([])
  const [connectError, setConnectError] = useState(false)
  const bots = [...mockBots, ...realBots]
  const [tests, setTests] = useState(loadTests)
  const [botKey, setBotKey] = useState(() => getInitialBot(mockBots))
  /** ลำดับของคำตอบที่กำลังดูเบื้องหลัง null คือดูคำตอบล่าสุด */
  const [picked, setPicked] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [waiting, setWaiting] = useState('')
  const [failed, setFailed] = useState<{ question: string; reason: string } | null>(null)
  const log = useRef<HTMLUListElement>(null)
  const phone = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef(0)
  const request = useRef<AbortController>(null)

  useEffect(() => saveTests(tests), [tests])
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      request.current?.abort()
    },
    [],
  )
  useEffect(() => {
    let active = true
    loadRealAgents().then(
      (agents) => active && setRealBots(agents),
      () => active && setConnectError(true),
    )
    return () => {
      active = false
    }
  }, [])

  const index = Math.max(0, bots.findIndex((item) => getKey(item) === botKey))
  const bot = bots[index]
  const key = getKey(bot)
  const { turns, verdicts } = tests[key] ?? EMPTY_TEST
  const getTone = (item: ChatAgent) => (item.realId ? 'green' : getBotColor(mockBots, mockBots.indexOf(item)))
  const suggested = getTestQuestions(bot)
  // คำถามที่พิมพ์เองนับเป็นข้อทดสอบเมื่อให้คะแนนแล้ว
  const questions = [...suggested, ...Object.keys(verdicts).filter((question) => !suggested.includes(question))]
  const shownTurn = turns[picked ?? turns.length - 1]

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [key, turns.length, waiting, failed])

  const updateTest = (change: (test: BotTest) => BotTest) => setTests((all) => ({ ...all, [key]: change(all[key] ?? EMPTY_TEST) }))

  /** เลิกรอคำตอบที่ค้างอยู่ ใช้เมื่อเปลี่ยนบอทหรือเริ่มใหม่ */
  const stopWaiting = () => {
    clearTimeout(timer.current)
    request.current?.abort()
    setWaiting('')
    setFailed(null)
    setPicked(null)
  }

  const askReal = async (agentId: string, question: string) => {
    const user = tests[key]?.user ?? crypto.randomUUID()
    updateTest((test) => ({ ...test, user }))
    const controller = new AbortController()
    request.current = controller
    try {
      const text = await askRealAgent(agentId, user, question, controller.signal)
      if (controller.signal.aborted) return
      updateTest((test) => ({ ...test, turns: [...test.turns, { question, text, known: true }] }))
    } catch (error) {
      if (controller.signal.aborted) return
      setFailed({ question, reason: error instanceof TypeError ? 'ต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่' : (error as Error).message })
    }
    setWaiting('')
  }

  const ask = (text: string) => {
    const question = text.trim()
    if (!question || waiting) return
    setWaiting(question)
    setFailed(null)
    setPicked(null)
    // จอเล็กโทรศัพท์อยู่เหนือรายการคำถาม จึงเลื่อนกลับไปให้เห็นคำตอบ
    phone.current?.scrollIntoView({ block: 'nearest' })
    if (bot.realId) {
      void askReal(bot.realId, question)
      return
    }
    timer.current = window.setTimeout(() => {
      updateTest((test) => ({ ...test, turns: [...test.turns, { question, ...getReply(bot, question) }] }))
      setWaiting('')
    }, REPLY_DELAY)
  }

  const rate = (question: string, verdict: Verdict) =>
    updateTest((test) => {
      const next = { ...test.verdicts }
      // กดซ้ำคือยกเลิก
      if (next[question] === verdict) delete next[question]
      else next[question] = verdict
      return { ...test, verdicts: next }
    })

  return (
    <AppShell mode="chat" page="Chat test" width="fluid">
      <p className="row muted">
        Chat test <span className="tag">{bot.realId ? 'Agent จริง' : 'ข้อมูลจำลอง'}</span>
      </p>
      <div className="page-head">
        <h1>ห้องซ้อมของบอท</h1>
        <p className="muted">ลองถามแบบลูกค้า แล้วให้คะแนนคำตอบก่อนเปิดใช้จริง</p>
      </div>

      <div className="calls-container">
        <div className="rehearsal">
          <section className="rehearsal-card bot-picker" aria-labelledby="pick-heading">
            <h2 id="pick-heading">บอทที่จะซ้อม</h2>
            <ul>
              {bots.map((item) => (
                <li key={getKey(item)} className={`tone-${getTone(item)}`}>
                  <button
                    type="button"
                    aria-pressed={item === bot}
                    onClick={() => {
                      stopWaiting()
                      setMessage('')
                      setBotKey(getKey(item))
                    }}
                  >
                    <span className="bot-face">
                      <NavIcon name="agents" />
                    </span>
                    <span>
                      <strong>{item.name}</strong>
                      <span className={isLive(item) || item.realId ? 'bot-status live' : 'bot-status'}>{item.realId ? 'Agent จริงบน BOTNOI' : isLive(item) ? 'ตอบลูกค้าอยู่' : 'แบบร่าง'}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {connectError && (
              <p className="muted field-hint" role="status">
                ดึง Agent จริงจาก BOTNOI ไม่ได้ ตรวจ API key ในไฟล์ .env ตอนนี้ใช้บอทจำลองไปก่อน
              </p>
            )}
          </section>

          <div ref={phone} className={`rehearsal-phone tone-${getTone(bot)}`}>
            <PhoneFrame
              name={bot.name}
              status={<p className="bot-status live">{waiting ? 'กำลังพิมพ์…' : 'พร้อมคุย'}</p>}
              action={
                <button
                  type="button"
                  className="text-button"
                  disabled={!turns.length && !waiting && !failed}
                  onClick={() => {
                    stopWaiting()
                    updateTest(() => EMPTY_TEST)
                    input.current?.focus({ preventScroll: true })
                  }}
                >
                  เริ่มใหม่
                </button>
              }
            >
              <ul key={key} ref={log} className="bot-chat" role="log" aria-label={`แชทกับ ${bot.name}`} tabIndex={0}>
                {!bot.realId && <li>{GREETINGS[bot.tone]}</li>}
                {turns.map((turn, position) => [
                  <li key={`q${position}`} className="mine">
                    {turn.question}
                  </li>,
                  <li key={`a${position}`} className={turn === shownTurn ? 'answer shown' : 'answer'}>
                    <button type="button" className="answer-text" aria-pressed={turn === shownTurn} title="ดูเบื้องหลังคำตอบนี้" onClick={() => setPicked(position)}>
                      {turn.text}
                    </button>
                    <span className="answer-rate" role="group" aria-label={`ให้คะแนนคำตอบของ “${turn.question}”`}>
                      <button type="button" aria-label="ตอบดี" aria-pressed={verdicts[turn.question] === 'good'} onClick={() => rate(turn.question, 'good')}>
                        <ThumbIcon />
                      </button>
                      <button type="button" aria-label="ต้องแก้" aria-pressed={verdicts[turn.question] === 'bad'} onClick={() => rate(turn.question, 'bad')}>
                        <ThumbIcon down />
                      </button>
                    </span>
                  </li>,
                ])}
                {(waiting || failed) && <li className="mine">{waiting || failed?.question}</li>}
                {failed && (
                  <li>
                    {failed.reason}{' '}
                    <button type="button" className="text-button" onClick={() => ask(failed.question)}>
                      ลองอีกครั้ง
                    </button>
                  </li>
                )}
                {waiting && (
                  <li>
                    <span className="bot-typing" role="img" aria-label="บอทกำลังพิมพ์">
                      <i />
                      <i />
                      <i />
                    </span>
                  </li>
                )}
              </ul>
              <form
                className="phone-input"
                onSubmit={(event) => {
                  event.preventDefault()
                  input.current?.focus({ preventScroll: true })
                  if (waiting || !message.trim()) return
                  ask(message)
                  setMessage('')
                }}
              >
                <input
                  ref={input}
                  type="text"
                  aria-label="ข้อความ"
                  aria-describedby="test-note"
                  placeholder="พิมพ์แบบที่ลูกค้าจะถาม"
                  autoComplete="off"
                  maxLength={300}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
                <button type="submit" className="button primary" aria-disabled={Boolean(waiting)}>
                  ส่ง
                </button>
              </form>
            </PhoneFrame>
            <p id="test-note" className="muted">
              {bot.realId ? 'ข้อความส่งไปหา Agent จริงบน BOTNOI และอาจใช้เครดิต อย่าพิมพ์ข้อมูลส่วนตัว' : 'เครื่องมือทำงานจริง อาจเปลี่ยนข้อมูลจริงได้ · การซ้อมไม่เสียเครดิต'}
            </p>
          </div>

          <section className="rehearsal-card test-questions" aria-labelledby="questions-heading">
            <h2 id="questions-heading">คำถามที่ควรลอง</h2>
            <ul>
              {questions.map((question) => {
                const verdict = verdicts[question]
                const asked = turns.some((turn) => turn.question === question)
                return (
                  <li key={question} className={verdict ?? (asked ? 'asked' : '')}>
                    <button type="button" aria-disabled={Boolean(waiting)} onClick={() => ask(question)}>
                      <i aria-hidden="true">{verdict === 'good' ? '✓' : verdict === 'bad' ? '!' : ''}</i>
                      <span>
                        {question}
                        {(verdict || asked) && <small>{verdict === 'good' ? 'ตอบดี' : verdict === 'bad' ? 'ต้องแก้' : 'รอให้คะแนน'}</small>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <div className="rehearsal-side">
            <ReadyMeter bot={bot} verdicts={questions.map((question) => verdicts[question])} />
            <AnswerDetails bot={bot} turn={shownTurn} />
          </div>
        </div>
      </div>
    </AppShell>
  )
}
