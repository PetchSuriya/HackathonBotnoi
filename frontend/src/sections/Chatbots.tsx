import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { BotBuilder } from '../components/BotBuilder'
import { BotPhone, PhoneFrame } from '../components/BotPhone'
import { DeleteDialog } from '../components/DeleteDialog'
import { FALLBACK_REPLIES, GREETINGS, getBotColor, isLive, loadChatAgents, saveChatAgents } from '../data/chatbots'
import type { ChatAgent, Fallback, Tone } from '../data/chatbots'
import { useReloadOnReturn } from '../data/storage'
import { t } from '../i18n'

/** ปุ่มที่กดหายไปหลังบันทึก จึงเลื่อนและย้ายโฟกัสไปที่บอทตัวนั้น */
const showBot = (name: string) =>
  requestAnimationFrame(() => {
    const phone = document.querySelector<HTMLElement>(`[data-bot="${CSS.escape(name)}"]`)
    phone?.focus({ preventScroll: true })
    phone?.scrollIntoView({ block: 'nearest' })
  })

/** Mockup: ซ้ายคุยเพื่อสร้าง ขวาเป็นบอททุกตัว บอทที่กำลังสร้างเห็นตัวอย่างสดในโทรศัพท์เครื่องแรก */
export function Chatbots() {
  useReloadOnReturn()
  const [bots, setBots] = useState(loadChatAgents)
  const [answers, setAnswers] = useState<string[]>([])
  // ลิงก์ ?edit= มาจากหน้า Chat test
  const [editing, setEditing] = useState(() => new URLSearchParams(window.location.search).get('edit') ?? '')
  const [deleting, setDeleting] = useState('')
  const live = bots.filter(isLive).length
  const [idea, tone, fallback, name] = answers as [string?, Tone?, Fallback?, string?]

  const update = (next: ChatAgent[]) => {
    setBots(next)
    saveChatAgents(next)
  }

  return (
    <AppShell mode="chat" page="Chatbots" width="fluid">
      {(notify) => (
        <>
          <p className="row muted">
            Chatbots <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="page-head">
            <h1>{t('แชทบอทของคุณ')}</h1>
            <p className="muted">
              {t`${bots.length} ตัว · ตอบลูกค้าอยู่ ${live} ตัว`}
            </p>
          </div>

          <div className="calls-container">
            <div className="chatbots">
              <BotBuilder
                answers={answers}
                existingNames={bots.map((bot) => bot.name)}
                onChange={setAnswers}
                onCreate={() => {
                  if (!idea || !tone || !fallback || !name) return
                  update([{ name, description: idea, tone, fallback, connections: { line: '', website: '' } }, ...bots])
                  setAnswers([])
                  notify(t`สร้าง “${name}” แล้ว ลองคุยดูก่อนเชื่อมช่องทางได้เลย`)
                  showBot(name)
                }}
              />

              <ul className="bots" aria-label={t('บอททั้งหมด')}>
                <li className={idea ? 'bot-item next building' : 'bot-item next'}>
                  <PhoneFrame name={name ?? t('บอทตัวใหม่')} status={<p className="bot-status">{idea ? t('กำลังสร้าง') : t('รอเรื่องเล่าจากคุณ')}</p>}>
                    {idea ? (
                      <ul className="bot-chat" aria-label={t('ตัวอย่างบอทที่กำลังสร้าง')}>
                        <li key={tone ?? 'typing'}>{tone ? GREETINGS[tone] : <Typing />}</li>
                        {tone && <li className="mine">{t('เรื่องนี้ตอบได้ไหม')}</li>}
                        {tone && <li key={fallback ?? 'wait'}>{fallback ? FALLBACK_REPLIES[fallback] : <Typing />}</li>}
                      </ul>
                    ) : (
                      <p className="bot-waiting">{t('ตอบน้องบอทไปทีละข้อ แล้วดูบอทของคุณเป็นรูปเป็นร่างตรงนี้')}</p>
                    )}
                  </PhoneFrame>
                  {idea && (
                    <div className="bot-foot">
                      <p>{idea}</p>
                    </div>
                  )}
                </li>

                {bots.map((bot, index) => (
                  <BotPhone
                    key={bot.name}
                    bot={bot}
                    color={getBotColor(bots, index)}
                    isEditing={editing === bot.name}
                    onEdit={() => setEditing(bot.name)}
                    onCancel={() => {
                      setEditing('')
                      showBot(bot.name)
                    }}
                    onSave={(change) => {
                      update(bots.map((item) => (item.name === bot.name ? { ...item, ...change } : item)))
                      setEditing('')
                      notify(t`บันทึก “${bot.name}” แล้ว`)
                      showBot(bot.name)
                    }}
                    onDelete={!isLive(bot) && bots.length > 1 ? () => setDeleting(bot.name) : undefined}
                  />
                ))}
              </ul>
            </div>
          </div>

          {deleting && (
            <DeleteDialog
              name={deleting}
              confirmLabel={t('ลบบอท')}
              onCancel={() => setDeleting('')}
              onConfirm={() => {
                update(bots.filter((bot) => bot.name !== deleting))
                setDeleting('')
                setEditing('')
                notify(t`ลบ “${deleting}” แล้ว`)
              }}
            >
              {t('บอทตัวนี้ยังไม่ได้ตอบลูกค้า')}
            </DeleteDialog>
          )}
        </>
      )}
    </AppShell>
  )
}

function Typing() {
  return (
    <span className="bot-typing" role="img" aria-label={t('กำลังรอคำตอบของคุณ')}>
      <i />
      <i />
      <i />
    </span>
  )
}
