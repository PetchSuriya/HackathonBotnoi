import { useState } from 'react'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { PauseIcon, PlayIcon } from '../components/Icons'
import { Placeholder } from '../components/Placeholder'
import { Transcript } from '../components/Transcript'
import { Waveform } from '../components/Waveform'
import { INDUSTRIES, LINKS } from '../data/content'

const OPTIONS = INDUSTRIES.map(({ id, name }) => ({ id, label: name }))

export function IndustryDemo() {
  const [industryId, setIndustryId] = useState(INDUSTRIES[0].id)
  // เดโมจำลอง: ใช้เมื่อยังไม่มี audioSrc กดแล้วคลื่นขยับแต่ไม่มีเสียง
  const [isPlaying, setIsPlaying] = useState(false)
  const industry = INDUSTRIES.find(({ id }) => id === industryId) ?? INDUSTRIES[0]

  function selectIndustry(id: string) {
    setIndustryId(id)
    setIsPlaying(false)
  }

  return (
    <section id="industry" className="container">
      <h2>ฟังตัวอย่างเสียงตามธุรกิจ</h2>
      <ChoiceGroup label="เลือกธุรกิจ" options={OPTIONS} value={industryId} onChange={selectIndustry} />

      <div className="panel industry">
        <div>
          <h3>{industry.title}</h3>
          <p className="muted">{industry.description}</p>
          {industry.audioSrc ? (
            // key ทำให้เสียงเดิมหยุดเมื่อเปลี่ยนธุรกิจ
            <audio key={industry.id} controls src={industry.audioSrc} />
          ) : (
            <div className="player">
              <button
                type="button"
                className="play"
                aria-label={isPlaying ? 'หยุดเสียงตัวอย่าง' : 'เล่นเสียงตัวอย่าง'}
                onClick={() => setIsPlaying((playing) => !playing)}
              >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
              </button>
              <Waveform active={isPlaying} />
              <span className="muted">00:42</span>
            </div>
          )}
          <ul className="tags">
            {industry.useCases.map((useCase) => (
              <li key={useCase}>{useCase}</li>
            ))}
          </ul>
        </div>
        <div>
          <a className="button" href={LINKS.contactSales}>
            ออกแบบโซลูชันด้วยกัน
          </a>
          {industry.transcript.length > 0 ? (
            <Transcript lines={industry.transcript} />
          ) : (
            <Placeholder label="ข้อความถอดเสียงของเดโมนี้" />
          )}
        </div>
      </div>
    </section>
  )
}
