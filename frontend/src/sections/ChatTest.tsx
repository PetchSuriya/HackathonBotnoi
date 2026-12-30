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
import { useReloadOnReturn } from '../data/storage'
import { t } from '../i18n'

const REPLY_DELAY = 700

/** เลือกบอทจากลิงก์ ?agent= ที่มาจากหน้า Chatbots */
function getInitialBot(bots: ChatAgent[]) {
  const name = new URLSearchParams(window.location.search).get('agent')
  return (bots.find((bot) => bot.name === name) ?? bots[0]).name
}

/** Mockup: ห้องซ้อมของบอท คำตอบกำหนดไว้ล่วงหน้า ไม่ได้เรียกบอทหรือเครื่องมือจริง */
export function ChatTest() {
  useReloadOnReturn()
  const [bots] = useState(loadChatAgents)
  const [tests, setTests] = useState(loadTests)
  const [botName, setBotName] = useState(() => getInitialBot(bots))
  /** ลำดับของคำตอบที่กำลังดูเบื้องหลัง null คือดูคำตอบล่าสุด */
  const [picked, setPicked] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [waiting, setWaiting] = useState('')
  const log = useRef<HTMLUListElement>(null)
  const phone = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef(0)

  useEffect(() => saveTests(tests), [tests])
  useEffect(() => () => clearTimeout(timer.current), [])

  const index = Math.max(0, bots.findIndex((item) => item.name === botName))
  const bot = bots[index]
  const { turns, verdicts } = tests[bot.name] ?? EMPTY_TEST
  const suggested = getTestQuestions(bot)
  // คำถามที่พิมพ์เองนับเป็นข้อทดสอบเมื่อให้คะแนนแล้ว
  const questions = [...suggested, ...Object.keys(verdicts).filter((question) => !suggested.includes(question))]
  const shownTurn = turns[picked ?? turns.length - 1]

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [bot.name, turns.length, waiting])

  const updateTest = (change: (test: BotTest) => BotTest) => setTests((all) => ({ ...all, [bot.name]: change(all[bot.name] ?? EMPTY_TEST) }))

  /** เลิกรอคำตอบที่ค้างอยู่ ใช้เมื่อเปลี่ยนบอทหรือเริ่มใหม่ */
  const stopWaiting = () => {
    clearTimeout(timer.current)
    setWaiting('')
    setPicked(null)
  }

  const ask = (text: string) => {
    const question = text.trim()
    if (!question || waiting) return
    setWaiting(question)
    setPicked(null)
    // จอเล็กโทรศัพท์อยู่เหนือรายการคำถาม จึงเลื่อนกลับไปให้เห็นคำตอบ
    phone.current?.scrollIntoView({ block: 'nearest' })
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
        Chat test <span className="tag">{t('ข้อมูลจำลอง')}</span>
      </p>
      <div className="page-head">
        <h1>{t('ห้องซ้อมของบอท')}</h1>
        <p className="muted">{t('ลองถามแบบลูกค้า แล้วให้คะแนนคำตอบก่อนเปิดใช้จริง')}</p>
      </div>

      <div className="calls-container">
        <div className="rehearsal">
          <section className="rehearsal-card bot-picker" aria-labelledby="pick-heading">
            <h2 id="pick-heading">{t('บอทที่จะซ้อม')}</h2>
            <ul>
              {bots.map((item, position) => (
                <li key={item.name} className={`tone-${getBotColor(bots, position)}`}>
                  <button
                    type="button"
                    aria-pressed={item === bot}
                    onClick={() => {
                      stopWaiting()
                      setMessage('')
                      setBotName(item.name)
                    }}
                  >
                    <span className="bot-face">
                      <NavIcon name="agents" />
                    </span>
                    <span>
                      <strong>{item.name}</strong>
                      <span className={isLive(item) ? 'bot-status live' : 'bot-status'}>{isLive(item) ? t('ตอบลูกค้าอยู่') : t('แบบร่าง')}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <div ref={phone} className={`rehearsal-phone tone-${getBotColor(bots, index)}`}>
            <PhoneFrame
              name={bot.name}
              status={<p className="bot-status live">{waiting ? t('กำลังพิมพ์…') : t('พร้อมคุย')}</p>}
              action={
                <button
                  type="button"
                  className="text-button"
                  disabled={!turns.length && !waiting}
                  onClick={() => {
                    stopWaiting()
                    updateTest(() => EMPTY_TEST)
                    input.current?.focus({ preventScroll: true })
                  }}
                >
                  {t('เริ่มใหม่')}
                </button>
              }
            >
              <ul key={bot.name} ref={log} className="bot-chat" role="log" aria-label={t`แชทกับ ${bot.name}`} tabIndex={0}>
                <li>{GREETINGS[bot.tone]}</li>
                {turns.map((turn, position) => [
                  <li key={`q${position}`} className="mine">
                    {turn.question}
                  </li>,
                  <li key={`a${position}`} className={turn === shownTurn ? 'answer shown' : 'answer'}>
                    <button type="button" className="answer-text" aria-pressed={turn === shownTurn} title={t('ดูเบื้องหลังคำตอบนี้')} onClick={() => setPicked(position)}>
                      {turn.text}
                    </button>
                    <span className="answer-rate" role="group" aria-label={t`ให้คะแนนคำตอบของ “${turn.question}”`}>
                      <button type="button" aria-label={t('ตอบดี')} aria-pressed={verdicts[turn.question] === 'good'} onClick={() => rate(turn.question, 'good')}>
                        <ThumbIcon />
                      </button>
                      <button type="button" aria-label={t('ต้องแก้')} aria-pressed={verdicts[turn.question] === 'bad'} onClick={() => rate(turn.question, 'bad')}>
                        <ThumbIcon down />
                      </button>
                    </span>
                  </li>,
                ])}
                {waiting && <li className="mine">{waiting}</li>}
                {waiting && (
                  <li>
                    <span className="bot-typing" role="img" aria-label={t('บอทกำลังพิมพ์')}>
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
                  aria-label={t('ข้อความ')}
                  aria-describedby="test-note"
                  placeholder={t('พิมพ์แบบที่ลูกค้าจะถาม')}
                  autoComplete="off"
                  maxLength={300}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
                <button type="submit" className="button primary" aria-disabled={Boolean(waiting)}>
                  {t('ส่ง')}
                </button>
              </form>
            </PhoneFrame>
            <p id="test-note" className="muted">
              {t('เครื่องมือทำงานจริง อาจเปลี่ยนข้อมูลจริงได้ · การซ้อมไม่เสียเครดิต')}
            </p>
          </div>

          <section className="rehearsal-card test-questions" aria-labelledby="questions-heading">
            <h2 id="questions-heading">{t('คำถามที่ควรลอง')}</h2>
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
                        {(verdict || asked) && <small>{verdict === 'good' ? t('ตอบดี') : verdict === 'bad' ? t('ต้องแก้') : t('รอให้คะแนน')}</small>}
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
