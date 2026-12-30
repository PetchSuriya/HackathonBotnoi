import { useState } from 'react'
import type { ReactNode } from 'react'
import { FALLBACKS, GREETINGS, TONES, isLive } from '../data/chatbots'
import type { ChatAgent, Fallback, Tone } from '../data/chatbots'
import { getReply, getSuggestions } from '../data/chatTest'
import { ChoiceGroup } from './ChoiceGroup'
import { LineIcon, NavIcon } from './Icons'
import { t } from '../i18n'

/** กรอบโทรศัพท์ หัวเป็นชื่อบอทแบบเดียวกับแอปแชท */
export function PhoneFrame({ name, status, action, children }: { name: string; status: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="bot-phone">
      <div className="bot-top">
        <span className="bot-face">
          <NavIcon name="agents" />
        </span>
        <div>
          <h3>{name}</h3>
          {status}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

interface BotPhoneProps {
  bot: ChatAgent
  color: string
  isEditing: boolean
  /** ลบได้เฉพาะบอทที่ไม่ได้ตอบลูกค้าอยู่ */
  onDelete?: () => void
  onEdit: () => void
  onCancel: () => void
  onSave: (change: Pick<ChatAgent, 'description' | 'tone' | 'fallback'>) => void
}

/** บอทหนึ่งตัวเป็นโทรศัพท์หนึ่งเครื่อง กดแก้ไขแล้วหน้าจอเปลี่ยนเป็นหน้าตั้งค่า */
export function BotPhone({ bot, color, isEditing, onDelete, onEdit, onCancel, onSave }: BotPhoneProps) {
  const { line, website } = bot.connections
  const question = getSuggestions(bot)[0]
  const channelsHref = `/chat-channels.html?agent=${encodeURIComponent(bot.name)}`
  return (
    <li className={`bot-item tone-${color}`} data-bot={bot.name} tabIndex={-1}>
      <PhoneFrame name={bot.name} status={<p className={isLive(bot) ? 'bot-status live' : 'bot-status'}>{isLive(bot) ? t('ตอบลูกค้าอยู่') : t('แบบร่าง')}</p>}>
        {isEditing ? (
          <BotSettings bot={bot} onCancel={onCancel} onSave={onSave} onDelete={onDelete} />
        ) : (
          <ul className="bot-chat" aria-label={t`ตัวอย่างการคุยของ ${bot.name}`}>
            <li>{GREETINGS[bot.tone]}</li>
            <li className="mine">{question}</li>
            <li>{getReply(bot, question).text}</li>
          </ul>
        )}
      </PhoneFrame>
      {!isEditing && (
        <div className="bot-foot">
          <p>{bot.description}</p>
          <div className="bot-channels">
            {line && (
              <span>
                <LineIcon /> {line}
              </span>
            )}
            {website && (
              <span>
                <NavIcon name="globe" /> {website}
              </span>
            )}
            {!isLive(bot) && <a href={channelsHref}>{t('+ เชื่อมช่องทางเพื่อเริ่มใช้')}</a>}
          </div>
          <div className="bot-actions">
            <a className="button primary" aria-label={t`ลองคุยกับ ${bot.name}`} href={`/chat-test.html?agent=${encodeURIComponent(bot.name)}`}>
              {t('ลองคุย')}
            </a>
            <button type="button" className="button" aria-label={t`แก้ไข ${bot.name}`} onClick={onEdit}>
              {t('แก้ไข')}
            </button>
          </div>
        </div>
      )}
    </li>
  )
}

function BotSettings({ bot, onDelete, onCancel, onSave }: Pick<BotPhoneProps, 'bot' | 'onDelete' | 'onCancel' | 'onSave'>) {
  const [description, setDescription] = useState(bot.description)
  const [tone, setTone] = useState(bot.tone)
  const [fallback, setFallback] = useState(bot.fallback)
  const [error, setError] = useState('')
  return (
    <form
      className="bot-settings"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (description.trim()) return onSave({ description: description.trim(), tone, fallback })
        setError(t('กรุณาบอกว่าบอทช่วยเรื่องอะไร'))
        event.currentTarget.querySelector('textarea')?.focus()
      }}
    >
      <label className="field">
        {t('ช่วยเรื่องอะไร')}
        <textarea
          rows={3}
          autoFocus
          maxLength={120}
          value={description}
          aria-invalid={Boolean(error)}
          aria-describedby="bot-error"
          onChange={(event) => {
            setDescription(event.target.value)
            setError('')
          }}
        />
      </label>
      <p id="bot-error" className="field-error" role="alert">
        {error}
      </p>
      <p>{t('วิธีคุย')}</p>
      <ChoiceGroup label={t('วิธีคุย')} options={TONES.map((item) => ({ id: item, label: item }))} value={tone} onChange={(id) => setTone(id as Tone)} />
      <p>{t('ถ้าตอบไม่ได้')}</p>
      <ChoiceGroup label={t('ถ้าตอบไม่ได้')} options={FALLBACKS.map((item) => ({ id: item, label: item }))} value={fallback} onChange={(id) => setFallback(id as Fallback)} />
      <div className="bot-actions">
        <button type="submit" className="button primary">
          {t('บันทึก')}
        </button>
        <button type="button" className="button" onClick={onCancel}>
          {t('ยกเลิก')}
        </button>
      </div>
      {onDelete && (
        <button type="button" className="text-button steady" onClick={onDelete}>
          {t('ลบบอทนี้')}
        </button>
      )}
    </form>
  )
}
