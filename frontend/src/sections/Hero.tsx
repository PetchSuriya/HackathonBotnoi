import { useRef, useState } from 'react'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { HeroBackdrop } from '../components/HeroBackdrop'
import { MicIcon, StopIcon } from '../components/Icons'
import { MiniRobot } from '../components/MiniRobot'
import { VoiceRing } from '../components/VoiceRing'
import { usePlayback } from '../components/motion'
import { HERO_DEMOS, HERO_LANGUAGES, INDUSTRIES, LINKS } from '../data/content'
import type { HeroLanguage } from '../data/content'
import { language as siteLanguage, t } from '../i18n'

const INDUSTRY_OPTIONS = INDUSTRIES.map(({ id, name }) => ({ id, label: name }))

export function Hero() {
  const [industryId, setIndustryId] = useState(INDUSTRIES[0].id)
  const [language, setLanguage] = useState<HeroLanguage>(siteLanguage)
  const stage = useRef<HTMLDivElement>(null)
  // เดโมจำลอง: เล่นบทสนทนาที่เขียนไว้ ยังไม่มีเสียง ไม่ได้ใช้ไมค์หรือต่อ Voicebot API
  const lines = HERO_DEMOS[industryId][language]
  const { position, start, stop, split } = usePlayback(lines)
  // บทสลับกันพูด เริ่มจาก AI เสมอ
  const isAgent = (index: number) => index % 2 === 0
  const speaker = position && (isAgent(position.line) ? 'agent' : 'customer')

  const toggleDemo = () => {
    if (position) return stop()
    start()
    // จอเล็กอาจเห็นบทสนทนาไม่ครบ เลื่อนลงเท่าที่จำเป็น
    stage.current?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <section id="hero" className="hero">
      <HeroBackdrop active={Boolean(position)} />
      <div className="container hero-grid">
        <div>
          <h1>
            {t('เสียงเดียว ที่ดูแล')}
            <br />
            {t('ลูกค้าทุกสาย')}
          </h1>
          <p className="lead">
            {t('Voicebot ที่เรียนรู้จากเอกสารของคุณ')}
            <br />
            {t('รับสาย โทรออก ส่งต่อพนักงาน')}
          </p>
          <div className="row hero-actions">
            <a className="button primary" href={LINKS.startFree}>
              {t('เริ่มใช้ฟรี')}
            </a>
            <a className="button" href={LINKS.bookDemo}>
              {t('จอง Demo')}
            </a>
            <MiniRobot speaker={speaker} onClick={toggleDemo} />
          </div>
          <p className="muted">{t('Voicebot พร้อมใช้ · Chatbot / Digital Human เร็วๆ นี้')}</p>
        </div>

        <div className="demo">
          <div className="row between">
            <h2>{t('เลือกธุรกิจ แล้วกดคุย')}</h2>
            <div className="segmented">
              <ChoiceGroup
                label={t('ภาษาของตัวอย่าง')}
                options={HERO_LANGUAGES}
                value={language}
                onChange={(id) => {
                  setLanguage(id as HeroLanguage)
                  if (position) start()
                }}
              />
            </div>
          </div>
          <ChoiceGroup
            label={t('ธุรกิจตัวอย่าง')}
            options={INDUSTRY_OPTIONS}
            value={industryId}
            onChange={(id) => {
              setIndustryId(id)
              // กำลังเล่นอยู่ก็เริ่มบทใหม่ให้เลย
              if (position) start()
            }}
          />

          <div ref={stage} className="demo-stage">
            <div>
              <VoiceRing speaker={speaker}>
                <button
                  type="button"
                  className="mic"
                  onClick={toggleDemo}
                >
                  {position ? <StopIcon /> : <MicIcon />}
                  {position ? t('หยุดคุย') : t('กดคุย')}
                </button>
              </VoiceRing>
              <p className="demo-status" role="status">
                {speaker === 'agent' && t('น้องบอทน้อยกำลังพูด')}
                {speaker === 'customer' && t('กำลังฟังลูกค้า')}
                {!speaker && t('บทสนทนาตัวอย่าง ยังไม่มีเสียง')}
              </p>
            </div>

            <ul className="demo-lines" lang={language}>
              {lines.map((_line, index) => {
                const { spoken, rest } = split(index)
                const waiting = position && index > position.line
                return (
                  <li
                    key={`${industryId}-${language}-${index}`}
                    className={`bubble${isAgent(index) ? '' : ' mine'}${waiting ? ' unspoken' : ''}`}
                  >
                    <span className="visually-hidden">{isAgent(index) ? t('น้องบอทน้อย') : t('ลูกค้า')}: </span>
                    {spoken}
                    {/* จองที่ไว้ก่อน หน้าจึงไม่ขยับระหว่างเล่น */}
                    <span className="unspoken">{rest}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
