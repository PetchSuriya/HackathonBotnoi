import { Placeholder } from '../components/Placeholder'
import { FEATURED_NEWS, LINKS, NEWS } from '../data/content'

export function News() {
  return (
    <section id="news" className="container">
      <div className="row between">
        <h2>ข่าวสาร</h2>
        <a href={LINKS.allNews}>ดูทั้งหมด →</a>
      </div>
      <div className="news">
        <article className="news-featured">
          <Placeholder label="ภาพข่าวเด่น" />
          <span className="tag">{FEATURED_NEWS.category}</span>
          <h3>{FEATURED_NEWS.title}</h3>
          <p className="muted">
            {FEATURED_NEWS.date} · {FEATURED_NEWS.excerpt}
          </p>
        </article>
        <div>
          {NEWS.map((item) => (
            <article key={item.id} className="news-item">
              <Placeholder label="ภาพ" />
              <div>
                <p className="muted">
                  {item.date} · {item.category}
                </p>
                <h3>{item.title}</h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
