import { useState } from 'react'
import { NewsCover } from '../components/NewsCover'
import { useInView } from '../components/motion'
import { LINKS, NEWS } from '../data/content'
import { t } from '../i18n'

export function News() {
  const { ref, inView } = useInView<HTMLDivElement>(0.3)
  const [active, setActive] = useState(0)
  // เปลี่ยนข่าวเองจนกว่าผู้ใช้จะเลือก
  const [isAuto, setIsAuto] = useState(true)
  const story = NEWS[active]

  return (
    <section id="news" className="container">
      <div className="row between section-head">
        <h2>
          {t('ข่าวสาร')} <span className="tag">{t('เนื้อหาตัวอย่าง')}</span>
        </h2>
        <a href={LINKS.allNews}>{t('ดูทั้งหมด →')}</a>
      </div>
      <div ref={ref} className={inView ? 'news' : 'news paused'}>
        {/* เปลี่ยน key เพื่อให้ข่าวใหม่เลื่อนเข้ามา */}
        <article key={story.id} className="news-featured">
          <NewsCover art={story.art} />
          <div>
            <p className="muted">
              <span className="tag">{story.category}</span> {story.date}
            </p>
            <h3>{story.title}</h3>
            <p>{story.excerpt}</p>
          </div>
        </article>
        <ul className="news-list">
          {NEWS.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={index === active}
                onClick={() => {
                  setActive(index)
                  setIsAuto(false)
                }}
              >
                <NewsCover art={item.art} />
                <span>
                  <span className="muted">
                    {item.category} · {item.date}
                  </span>
                  <strong>{item.title}</strong>
                </span>
                {/* แถบเวลาเต็มแล้วไปข่าวถัดไป ถ้าตั้งเครื่องให้ลดการเคลื่อนไหวจะไม่เปลี่ยนเอง */}
                {isAuto && index === active && <i className="news-time" onAnimationEnd={() => setActive((active + 1) % NEWS.length)} />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
