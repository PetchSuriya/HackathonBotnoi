import { CODE_SNIPPET, LINKS } from '../data/content'

export function Developers() {
  return (
    <section id="developers" className="container developers">
      <div>
        <h2>ต่อยอดด้วย Developer API</h2>
        <p className="muted">เชื่อม AI Agent เข้ากับระบบของคุณ</p>
        <a className="button" href={LINKS.apiDocs}>
          สำรวจ API Documentation
        </a>
      </div>
      <div className="screen code">
        <code>{CODE_SNIPPET}</code>
        {/* แถบแทนบรรทัดโค้ด ลบออกเมื่อใส่ snippet จริง */}
        {[46, 72, 58, 64, 30].map((width) => (
          <span key={width} className="skeleton" style={{ width: `${width}%` }} />
        ))}
      </div>
    </section>
  )
}
