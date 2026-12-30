import { useState } from 'react'
import { CallReplay } from '../components/CallReplay'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { IndustryIcon } from '../components/Icons'
import { INDUSTRIES, LINKS } from '../data/content'
import { t } from '../i18n'

const OPTIONS = INDUSTRIES.map(({ id, name }) => ({ id, label: name, icon: <IndustryIcon name={id} /> }))

export function IndustryDemo() {
  const [industryId, setIndustryId] = useState(INDUSTRIES[0].id)
  // กำลังเล่นอยู่แล้วเปลี่ยนธุรกิจ จะเล่นสายใหม่ต่อให้เลย
  const [isPlaying, setIsPlaying] = useState(false)
  const industry = INDUSTRIES.find(({ id }) => id === industryId) ?? INDUSTRIES[0]

  return (
    <section id="industry" className="container">
      <h2>{t('ฟังตัวอย่างเสียงตามธุรกิจ')}</h2>
      <div className="industry-picker">
        <ChoiceGroup label={t('เลือกธุรกิจ')} options={OPTIONS} value={industryId} onChange={setIndustryId} />
      </div>

      <div className={`industry ${industry.id}`}>
        <div key={`info-${industry.id}`} className="industry-info">
          <h3>{industry.title}</h3>
          <p className="muted">{industry.description}</p>
          <ul className="tags">
            {industry.useCases.map((useCase) => (
              <li key={useCase}>{useCase}</li>
            ))}
          </ul>
          <a className="button" href={LINKS.contactSales}>
            {t('ออกแบบโซลูชันด้วยกัน')}
          </a>
        </div>
        <CallReplay key={industry.id} industry={industry} autoPlay={isPlaying} onPlayingChange={setIsPlaying} />
      </div>
    </section>
  )
}
