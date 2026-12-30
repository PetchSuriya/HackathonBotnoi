import { isLive } from '../data/chatbots'
import type { ChatAgent } from '../data/chatbots'
import type { Verdict } from '../data/chatTest'
import { RobotFigure } from './MiniRobot'
import { t } from '../i18n'

/** สรุปว่าบอทผ่านกี่ข้อ หนึ่งขีดต่อหนึ่งคำถาม */
export function ReadyMeter({ bot, verdicts }: { bot: ChatAgent; verdicts: (Verdict | undefined)[] }) {
  const good = verdicts.filter((verdict) => verdict === 'good').length
  const bad = verdicts.filter((verdict) => verdict === 'bad').length
  const passed = good === verdicts.length
  const left = verdicts.length - good - bad
  const hint = passed
    ? isLive(bot)
      ? t('ผ่านครบทุกข้อ บอทตัวนี้พร้อมดูแลลูกค้า')
      : t('ผ่านครบทุกข้อ เชื่อมช่องทางแล้วเปิดใช้ได้เลย')
    : bad && !left
      ? t`มี ${bad} ข้อที่ต้องแก้ แก้แล้วกลับมาถามซ้ำได้`
      : good || bad
        ? t`เหลืออีก ${left} ข้อที่ยังไม่ได้ให้คะแนน`
        : t('กดคำถาม แล้วให้คะแนนใต้คำตอบของบอท')
  return (
    <section className="rehearsal-card ready-meter" aria-label={t('ผลการซ้อม')}>
      <div className={passed ? 'ready-robot cheer' : 'ready-robot'}>
        <RobotFigure />
      </div>
      <div>
        <p className="ready-score" role="status">
          {t('ผ่าน')} <strong>{good}</strong> {t`จาก ${verdicts.length} ข้อ`}
        </p>
        <div className="ready-bars" aria-hidden="true">
          {verdicts.map((verdict, index) => (
            <i key={index} className={verdict} />
          ))}
        </div>
        <p>{hint}</p>
        {passed && !isLive(bot) && (
          <a className="button primary" href={`/chat-channels.html?agent=${encodeURIComponent(bot.name)}`}>
            {t('เชื่อมช่องทาง')}
          </a>
        )}
      </div>
    </section>
  )
}
