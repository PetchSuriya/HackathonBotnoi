import { useEffect, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { NavIcon } from '../components/Icons'
import type { NavIconName } from '../components/Icons'
import { getLinkedMode } from '../components/linkedMode'
import { PostBox } from '../components/PostBox'
import { formatNoticeDay, getMutedAlerts, getNotices, loadRead, saveRead } from '../data/notifications'
import type { NoticeKind } from '../data/notifications'
import { useReloadOnReturn } from '../data/storage'
import { t } from '../i18n'

/** แสตมป์บนซอง บอกว่าเป็นเรื่องอะไร */
const STAMPS: Record<NoticeKind, { label: string; icon: NavIconName; tone: string }> = {
  credit: { label: t('เครดิต|title'), icon: 'card', tone: 'amber' },
  handoff: { label: t('ขอคุยกับคน'), icon: 'phone', tone: 'red' },
  campaign: { label: t('แคมเปญ'), icon: 'check', tone: 'green' },
  weekly: { label: t('สรุปสัปดาห์'), icon: 'analysis', tone: 'blue' },
  invite: { label: t('ทีม'), icon: 'team', tone: 'violet' },
}

/** Mockup: ตู้จดหมาย แต่ละเรื่องเป็นซอง กดแล้วเปิดอ่านในหน้านี้ */
export function Notifications() {
  useReloadOnReturn()
  const [notices] = useState(getNotices)
  const [muted] = useState(getMutedAlerts)
  const [read, setRead] = useState(loadRead)
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState('')

  useEffect(() => saveRead(read), [read])

  const unread = notices.filter(({ id }) => !read.includes(id)).length
  // ซองที่เปิดอยู่ถือว่าอ่านแล้ว แต่ต้องไม่หายไประหว่างอ่าน
  const shown = filter === 'all' ? notices : notices.filter(({ id }) => id === openId || !read.includes(id))
  const days = [...new Set(shown.map(({ day }) => day))]
  const mode = getLinkedMode()
  // หน้าที่ใช้ร่วมกันสองโหมดต้องกลับไปในโหมดเดิม
  const keepMode = (href: string) => (mode === 'chat' && href === '/members.html' ? `${href}?mode=chat` : href)

  return (
    <AppShell page={t('การแจ้งเตือน')} mode={mode} width="fluid">
      <p className="row muted">
        {t('การแจ้งเตือน')} <span className="tag">{t('ข้อมูลจำลอง')}</span>
      </p>
      <div className="page-head">
        <h1>{t('การแจ้งเตือน')}</h1>
        <p className="muted">{t('กดที่ซองเพื่อเปิดอ่าน')}</p>
      </div>

      <div className="calls-container">
        <div className="post-office">
          <section className="post-side" aria-label={t('สรุปการแจ้งเตือน')}>
            <div className="post-count" role="status">
              {unread ? (
                <>
                  <strong>{unread}</strong> {t('เรื่องที่ยังไม่ได้อ่าน')}
                </>
              ) : (
                <b>{t('อ่านครบทุกเรื่องแล้ว')}</b>
              )}
            </div>
            <PostBox unread={unread} />
          </section>

          <div className="post-main">
            <div className="post-tools">
              <div className="segmented">
                <ChoiceGroup
                  label={t('แสดง')}
                  options={[
                    { id: 'all', label: t`ทั้งหมด ${notices.length}` },
                    { id: 'unread', label: t`ยังไม่อ่าน ${unread}` },
                  ]}
                  value={filter}
                  onChange={(id) => {
                    setFilter(id)
                    setOpenId('')
                  }}
                />
              </div>
              <button type="button" className="button" disabled={!unread} onClick={() => setRead([...new Set([...read, ...notices.map(({ id }) => id)])])}>
                {t('อ่านแล้วทั้งหมด')}
              </button>
            </div>

            {!shown.length && (
              <div className="post-empty">
                <NavIcon name="smile" />
                <p>{notices.length ? t('ไม่มีเรื่องที่ค้างอ่าน') : t('ยังไม่มีการแจ้งเตือน')}</p>
              </div>
            )}

            {days.map((day) => (
              <section key={day} aria-labelledby={`day-${day}`}>
                <h2 id={`day-${day}`} className="post-day">
                  {formatNoticeDay(day)}
                </h2>
                <ul className="envelopes">
                  {shown
                    .filter((notice) => notice.day === day)
                    .map((notice) => {
                      const stamp = STAMPS[notice.kind]
                      const isOpen = notice.id === openId
                      const isNew = !read.includes(notice.id)
                      return (
                        <li key={notice.id} className={`envelope tone-${stamp.tone}${isNew ? ' new' : ''}${isOpen ? ' open' : ''}`}>
                          <button
                            type="button"
                            className="envelope-front"
                            aria-expanded={isOpen}
                            aria-controls={`letter-${notice.id}`}
                            onClick={() => {
                              setOpenId(isOpen ? '' : notice.id)
                              if (isNew) setRead([...read, notice.id])
                            }}
                          >
                            <span className="stamp">
                              <NavIcon name={stamp.icon} />
                            </span>
                            <span className="envelope-text">
                              <span className="envelope-kind">
                                {stamp.label}
                                {notice.clock && t` · ${notice.clock} น.`}
                                {isNew && <b>{t('ใหม่')}</b>}
                              </span>
                              <strong>{notice.title}</strong>
                              <span>{notice.detail}</span>
                            </span>
                            <NavIcon name={isOpen ? 'up' : 'down'} />
                          </button>
                          <div id={`letter-${notice.id}`} className="letter" hidden={!isOpen}>
                            <p>{notice.body}</p>
                            <dl>
                              {notice.facts.map(([label, value]) => (
                                <div key={label}>
                                  <dt>{label}</dt>
                                  <dd>{value}</dd>
                                </div>
                              ))}
                            </dl>
                            <a className="button primary" href={keepMode(notice.link.href)}>
                              {notice.link.label}
                            </a>
                          </div>
                        </li>
                      )
                    })}
                </ul>
              </section>
            ))}

            <p className="post-settings">
              {muted.length > 0 && <>{t`ปิดเตือนในระบบไว้: ${muted.join(', ')} ·`} </>}
              <a href={mode === 'chat' ? '/profile.html?mode=chat#alerts' : '/profile.html#alerts'}>{t('เลือกเรื่องที่อยากให้เตือน')}</a>
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
