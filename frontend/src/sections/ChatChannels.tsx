import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChannelShop } from '../components/ChannelShop'
import { LineIcon, NavIcon } from '../components/Icons'
import { CHAT_CHANNELS } from '../data/chatChannels'
import type { ChatChannelId } from '../data/chatChannels'
import { getBotColor, loadChatAgents, saveChatAgents } from '../data/chatbots'
import { useReloadOnReturn } from '../data/storage'
import { t } from '../i18n'

/** Mockup: ยังไม่ได้เชื่อมกับ LINE หรือเว็บไซต์จริง เลือกบอทจากลิงก์ ?agent= ที่มาจากหน้า Chatbots และ Chat test ได้ */
export function ChatChannels() {
  useReloadOnReturn()
  const [bots, setBots] = useState(loadChatAgents)
  const [botName, setBotName] = useState(() => new URLSearchParams(window.location.search).get('agent'))
  const bot = bots.find(({ name }) => name === botName) ?? bots[0]
  const color = getBotColor(bots, bots.indexOf(bot))
  const open = CHAT_CHANNELS.filter(({ id }) => bot.connections[id]).length

  const saveConnection = (id: ChatChannelId, value: string) => {
    const next = bots.map((item) => (item === bot ? { ...item, connections: { ...item.connections, [id]: value } } : item))
    setBots(next)
    saveChatAgents(next)
  }

  return (
    <AppShell mode="chat" page={t('ช่องทาง')} width="fluid">
      {(notify) => (
        <>
          <p className="row muted">
            {t('ช่องทาง')} <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="page-head">
            <h1>{t('ลูกค้าเจอบอทของคุณที่ไหนบ้าง')}</h1>
            <p className="muted">
              {t`${bot.name} · เปิดอยู่ ${open} จาก ${CHAT_CHANNELS.length} ช่องทาง`}
            </p>
          </div>

          <div className="calls-container">
            <ul className="shop-bots" aria-label={t('เลือกบอท')}>
              {bots.map((item, index) => (
                <li key={item.name} className={`tone-${getBotColor(bots, index)}`}>
                  <button type="button" aria-pressed={item === bot} onClick={() => setBotName(item.name)}>
                    <span className="bot-face">
                      <NavIcon name="agents" />
                    </span>
                    <strong>{item.name}</strong>
                    {CHAT_CHANNELS.map(({ id, name }) => (
                      <span key={id} className={item.connections[id] ? 'shop-dot on' : 'shop-dot'}>
                        {id === 'line' ? <LineIcon /> : <NavIcon name="globe" />}
                        <span className="visually-hidden">
                          {name} {item.connections[id] ? t('เชื่อมแล้ว') : t('ยังไม่เชื่อม')}
                        </span>
                      </span>
                    ))}
                  </button>
                </li>
              ))}
            </ul>

            <ul className={`shops tone-${color}`} aria-label={t`ช่องทางของ ${bot.name}`}>
              {CHAT_CHANNELS.map((channel) => (
                <ChannelShop
                  key={`${bot.name}/${channel.id}`}
                  channel={channel}
                  bot={bot}
                  findOwner={(value) =>
                    bots.find((item) => item !== bot && item.connections[channel.id].toLowerCase() === value.toLowerCase())?.name
                  }
                  onSave={(value) => {
                    saveConnection(channel.id, value)
                    notify(t`เชื่อม ${channel.name} ${value} กับ ${bot.name} แล้ว (จำลอง)`)
                  }}
                  onUnlink={() => {
                    saveConnection(channel.id, '')
                    notify(t`ยกเลิกการเชื่อม ${channel.name} แล้ว`)
                  }}
                />
              ))}
            </ul>
          </div>
        </>
      )}
    </AppShell>
  )
}
