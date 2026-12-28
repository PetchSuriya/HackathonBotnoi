import { useState } from 'react'
import { EyeIcon, EyeOffIcon, GoogleIcon, LineIcon } from '../components/Icons'

/** Mockup: ยังไม่ส่งหรือเก็บข้อมูลที่กรอก ทุกปุ่มแค่แสดงข้อความแจ้ง */
export function Login() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [notice, setNotice] = useState('')

  // TODO: เปลี่ยนเป็นการเรียกระบบจริงเมื่อ backend พร้อม
  const showNotice = (feature: string) => setNotice(`${feature}ยังไม่เปิดใช้งานในตัวอย่างนี้`)

  return (
    <div className="login-page">
      <header className="container">
        <a className="logo" href="/">
          BOTNOI
        </a>
      </header>
      <main className="container login">
        <div>
          <p className="pill">พื้นที่ทำงาน BOTNOI Agent</p>
          <h1>เข้าสู่ระบบเพื่อจัดการ Agent ของคุณ</h1>
          <p className="lead">จัดการ Agent, SIP Trunk และผู้ให้บริการ พร้อมทดสอบเสียงได้ในที่เดียว</p>
        </div>

        <div className="panel login-card">
          <h2>เข้าสู่ระบบ</h2>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              showNotice('การเข้าสู่ระบบ')
            }}
          >
            <label htmlFor="username">ชื่อผู้ใช้</label>
            <input id="username" autoComplete="username" autoCapitalize="none" placeholder="กรอกชื่อผู้ใช้" required />

            <label htmlFor="password">รหัสผ่าน</label>
            <div className="password-field">
              <input
                id="password"
                type={isPasswordVisible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="กรอกรหัสผ่าน"
                required
              />
              <button
                type="button"
                aria-label={isPasswordVisible ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                onClick={() => setIsPasswordVisible((visible) => !visible)}
              >
                {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>

            <button type="button" className="text-button forgot" onClick={() => showNotice('การรีเซ็ตรหัสผ่าน')}>
              ลืมรหัสผ่าน?
            </button>
            <button type="submit" className="button primary">
              เข้าสู่ระบบ
            </button>
          </form>

          <p className="divider">หรือ</p>
          <div className="social">
            <button type="button" className="button" onClick={() => showNotice('การเข้าสู่ระบบด้วย LINE ')}>
              <LineIcon /> ดำเนินการต่อด้วย LINE
            </button>
            <button type="button" className="button" onClick={() => showNotice('การเข้าสู่ระบบด้วย Google ')}>
              <GoogleIcon /> ดำเนินการต่อด้วย Google
            </button>
          </div>

          <p className="login-notice" role="status">
            {notice}
          </p>
          <p className="center muted">
            ยังไม่มีบัญชี?{' '}
            <button type="button" className="text-button" onClick={() => showNotice('การสมัครสมาชิก')}>
              สมัครใช้งาน
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}
