import type { ChatChannelId } from '../data/chatChannels'
import { GREETINGS } from '../data/chatbots'
import type { ChatAgent } from '../data/chatbots'
import { NavIcon } from './Icons'
import { t } from '../i18n'

interface ShopSceneProps {
  channelId: ChatChannelId
  bot: ChatAgent
  /** ชื่อบัญชีหรือเว็บไซต์ที่แสดงในภาพ */
  account: string
  /** off ยังไม่เชื่อม, draft กำลังพิมพ์ชื่อ, on เชื่อมแล้ว */
  state: 'off' | 'draft' | 'on'
}

/** ภาพตัวอย่างว่าลูกค้าเจอบอทตรงไหน */
export function ShopScene({ channelId, bot, account, state }: ShopSceneProps) {
  const greeting = GREETINGS[bot.tone]
  const face = (
    <span className="bot-face">
      <NavIcon name="agents" />
    </span>
  )
  const label = channelId === 'line' ? t`ตัวอย่างห้องแชท LINE ของ ${account}` : t`ตัวอย่างหน้าเว็บ ${account} ที่มีปุ่มแชทมุมขวาล่าง`
  return (
    <div className={`shop-scene ${channelId} ${state}`} role="img" aria-label={t`${label} บอททักว่า ${greeting}`}>
      {channelId === 'line' ? (
        <div className="shop-line">
          <p className="shop-line-top">
            <b>‹</b>
            <strong>{account}</strong>
          </p>
          <p className="shop-line-day">{t('วันนี้')}</p>
          <div className="shop-line-row">
            {face}
            <div>
              <small>{account}</small>
              <p className="shop-greeting">{greeting}</p>
            </div>
          </div>
          <p className="shop-line-input">Aa</p>
        </div>
      ) : (
        <div className="shop-web">
          <p className="shop-web-bar">
            <i />
            <i />
            <i />
            <span>{account}</span>
          </p>
          <div className="shop-web-page">
            <i className="hero" />
            <i />
            <i />
            <i />
          </div>
          <div className="shop-widget">
            <div>
              <p className="shop-widget-top">{bot.name}</p>
              <p className="shop-greeting">{greeting}</p>
            </div>
            {face}
          </div>
        </div>
      )}
    </div>
  )
}
