import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { ChatChannel } from '../data/chatChannels'
import type { ChatAgent } from '../data/chatbots'
import { CodeText } from './CodeText'
import { CopyButton } from './CopyButton'
import { LineIcon, NavIcon } from './Icons'
import { ShopScene } from './ShopScene'

interface ChannelShopProps {
  channel: ChatChannel
  bot: ChatAgent
  /** บอทตัวอื่นที่ใช้บัญชีนี้อยู่แล้ว */
  findOwner: (value: string) => string | undefined
  onSave: (value: string) => void
  onUnlink: () => void
}

const getEmbedCode = (botName: string) => `<script\n  src="https://cdn.example.com/chat-widget.js"\n  data-bot="${botName.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"\n></script>`

/** หนึ่งช่องทางเป็นหนึ่งร้าน ภาพอยู่บน เชื่อมและแก้ไขได้ในการ์ดเลย ใส่ key ตามบอทเพื่อล้างค่าที่พิมพ์ค้าง */
export function ChannelShop({ channel, bot, findOwner, onSave, onUnlink }: ChannelShopProps) {
  const current = bot.connections[channel.id]
  const [value, setValue] = useState(current)
  const [step, setStep] = useState<'view' | 'edit' | 'unlink'>('view')
  const [error, setError] = useState('')
  const card = useRef<HTMLLIElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const isForm = !current || step === 'edit'
  const typed = value.trim().replace(/^https?:\/\//i, '')
  const errorId = `shop-error-${channel.id}`

  /** ปุ่มที่กดหายไปหลังเปลี่ยนขั้น จึงย้ายโฟกัสมาที่การ์ด */
  const backToView = (nextValue: string) => {
    setValue(nextValue)
    setError('')
    setStep('view')
    card.current?.focus({ preventScroll: true })
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsed = channel.parse(value.trim())
    const owner = parsed && findOwner(parsed)
    if (!parsed || owner) {
      setError(owner ? `${parsed} ใช้กับบอท “${owner}” อยู่ ลองใช้ชื่ออื่น` : channel.error)
      input.current?.focus()
      return
    }
    if (parsed !== current) onSave(parsed)
    backToView(parsed)
  }

  return (
    <li ref={card} className="shop" tabIndex={-1} aria-labelledby={`shop-${channel.id}`}>
      <ShopScene
        channelId={channel.id}
        bot={bot}
        account={(isForm ? typed : current) || channel.placeholder}
        state={current ? 'on' : typed ? 'draft' : 'off'}
      />
      <div className="shop-body">
        <div className="shop-head">
          {channel.id === 'line' ? <LineIcon /> : <NavIcon name="globe" />}
          <h2 id={`shop-${channel.id}`}>{channel.name}</h2>
          <p className={current ? 'bot-status live' : 'bot-status'}>{current ? 'ลูกค้าทักได้แล้ว' : 'ยังไม่เชื่อม'}</p>
        </div>

        {isForm ? (
          <form onSubmit={handleSubmit} noValidate>
            {!current && <p className="muted">{channel.description}</p>}
            <label className="field">
              {channel.field}
              <input
                ref={input}
                type="text"
                autoFocus={step === 'edit'}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={80}
                placeholder={channel.placeholder}
                value={value}
                aria-invalid={Boolean(error)}
                aria-describedby={errorId}
                onChange={(event) => {
                  setValue(event.target.value)
                  setError('')
                }}
              />
            </label>
            <p id={errorId} className="field-error" role="alert">
              {error}
            </p>
            <div className="shop-actions">
              <button type="submit" className="button primary">
                {current ? 'บันทึก' : `เชื่อม ${channel.name}`}
              </button>
              {current && (
                <button type="button" className="button" onClick={() => backToView(current)}>
                  ยกเลิก
                </button>
              )}
            </div>
          </form>
        ) : (
          <>
            <p className="shop-account">{current}</p>
            {step === 'unlink' ? (
              <div className="shop-confirm" role="group" aria-labelledby={`unlink-${channel.id}`}>
                <p id={`unlink-${channel.id}`}>ลูกค้าจะทักบอททางนี้ไม่ได้อีก ยืนยันไหม</p>
                <div className="shop-actions">
                  <button type="button" className="button" autoFocus onClick={() => backToView(current)}>
                    เก็บไว้
                  </button>
                  <button
                    type="button"
                    className="button danger"
                    onClick={() => {
                      onUnlink()
                      backToView('')
                    }}
                  >
                    ยืนยันยกเลิก
                  </button>
                </div>
              </div>
            ) : (
              <div className="shop-actions">
                <button type="button" className="button" aria-label={`เปลี่ยน ${channel.field}`} onClick={() => setStep('edit')}>
                  เปลี่ยน
                </button>
                <button type="button" className="text-button steady" aria-label={`ยกเลิกการเชื่อม ${channel.name}`} onClick={() => setStep('unlink')}>
                  ยกเลิกการเชื่อม
                </button>
              </div>
            )}
            {channel.id === 'website' && (
              <div className="shop-embed">
                <div>
                  <p>
                    วางโค้ดนี้ก่อน <code>&lt;/body&gt;</code> ของเว็บ <span className="tag">โค้ดตัวอย่าง</span>
                  </p>
                  <CopyButton text={getEmbedCode(bot.name)} subject="โค้ดสำหรับวางในเว็บ" />
                </div>
                <pre tabIndex={0} role="region" aria-label="โค้ดสำหรับวางในเว็บ">
                  <code>
                    <CodeText code={getEmbedCode(bot.name)} />
                  </code>
                </pre>
              </div>
            )}
          </>
        )}
      </div>
    </li>
  )
}
