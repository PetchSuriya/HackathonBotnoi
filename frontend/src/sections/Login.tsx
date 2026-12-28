import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { EyeIcon, EyeOffIcon, GoogleIcon, LineIcon } from '../components/Icons'
import { DEMO_ACCOUNT } from '../data/content'

/** Mockup: เทียบกับบัญชีทดลองในเบราว์เซอร์เท่านั้น ไม่ส่งหรือเก็บข้อมูลที่กรอก */
export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [notice, setNotice] = useState('')

  const showNotice = (feature: string) => setNotice(`${feature}ยังไม่เปิดใช้งานในตัวอย่างนี้`)

  // TODO: เปลี่ยนเป็นการเรียกระบบจริงเมื่อ backend พร้อม
  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    if (email.trim().toLowerCase() === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password) {
      window.location.href = '/dashboard.html'
    } else {
      setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง ลองใช้บัญชีทดลองด้านบน')
    }
  }

  const fillDemoAccount = () => {
    setEmail(DEMO_ACCOUNT.email)
    setPassword(DEMO_ACCOUNT.password)
    setError('')
  }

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
          <div className="demo-account">
            <p>
              <strong>บัญชีทดลอง</strong>
              <br />
              อีเมล: {DEMO_ACCOUNT.email}
              <br />
              รหัสผ่าน: {DEMO_ACCOUNT.password}
            </p>
            <button type="button" className="text-button" onClick={fillDemoAccount}>
              กรอกให้
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <label htmlFor="email">อีเมล</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="กรอกอีเมล"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="password">รหัสผ่าน</label>
            <div className="password-field">
              <input
                id="password"
                type={isPasswordVisible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="กรอกรหัสผ่าน"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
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
            <p className="login-error" role="alert">
              {error}
            </p>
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
