import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { HeroBackdrop } from '../components/HeroBackdrop'
import { EyeIcon, EyeOffIcon, FaqIcon, GlobeIcon, GoogleIcon, LineIcon, LockIcon, MailIcon } from '../components/Icons'
import { LanguageButton } from '../components/LanguageButton'
import { Logo } from '../components/Logo'
import { RobotFigure } from '../components/MiniRobot'
import { ThemeButton } from '../components/ThemeButton'
import { useLookAtPointer } from '../components/motion'
import { Waveform } from '../components/Waveform'
import { DEMO_ACCOUNT } from '../data/content'
import { t } from '../i18n'

type Mood = 'hello' | 'email' | 'shy' | 'peek' | 'sorry' | 'cheer'

/** คำพูดของหุ่นยนต์ตามสิ่งที่ผู้ใช้กำลังทำ */
const ROBOT_SAYS: Record<Mood, string> = {
  hello: t('สวัสดีค่ะ พร้อมทำงานแล้ว'),
  email: t('ใช้อีเมลที่สมัครไว้นะคะ'),
  shy: t('หลับตาอยู่ ไม่แอบดูค่ะ'),
  peek: t('เช็กรหัสให้ถูกก่อนนะคะ'),
  sorry: t('ไม่ตรงค่ะ ลองอีกครั้งนะคะ'),
  cheer: t('ครบแล้ว กดเข้าสู่ระบบได้เลย!'),
}

/** Mockup: เทียบกับบัญชีทดลองในเบราว์เซอร์เท่านั้น ไม่ส่งหรือเก็บข้อมูลที่กรอก */
export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [notice, setNotice] = useState('')

  const [focused, setFocused] = useState<'email' | 'password' | null>(null)
  const scene = useLookAtPointer<HTMLDivElement>()

  const getMood = (): Mood => {
    if (error) return 'sorry'
    if (focused === 'password') return isPasswordVisible ? 'peek' : 'shy'
    if (focused === 'email') return 'email'
    return email && password ? 'cheer' : 'hello'
  }
  const mood = getMood()

  const showNotice = (feature: string) => setNotice(t`${feature}ยังไม่เปิดใช้งานในตัวอย่างนี้`)

  // TODO: เปลี่ยนเป็นการเรียกระบบจริงเมื่อ backend พร้อม
  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    if (email.trim().toLowerCase() === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password) {
      window.location.href = '/dashboard.html'
    } else {
      setError(t('อีเมลหรือรหัสผ่านไม่ถูกต้อง ลองใช้บัญชีทดลอง'))
    }
  }

  const fillDemoAccount = () => {
    setEmail(DEMO_ACCOUNT.email)
    setPassword(DEMO_ACCOUNT.password)
    setError('')
  }

  return (
    <div className="login-page">
      <header>
        <Logo />
        <div className="row">
          <ThemeButton />
          <LanguageButton />
        </div>
      </header>

      <div ref={scene} className="login-scene">
        <HeroBackdrop active={false} />
        <div className={`login-robot ${mood}`} aria-hidden="true">
          <p key={mood} className="login-says">
            {ROBOT_SAYS[mood]}
          </p>
          <div className="login-figure">
            <i className="login-ripple" />
            <i className="login-ripple" />
            <RobotFigure />
            {/* งานที่ Agent ดูแล ลอยอยู่รอบตัว */}
            <span className="login-chip">
              <Waveform bars={7} active /> {t('รับสาย|feature')}
            </span>
            <span className="login-chip">
              <LineIcon /> LINE
            </span>
            <span className="login-chip">
              <FaqIcon name="knowledge" /> {t('เอกสาร')}
            </span>
            <span className="login-chip">
              <GlobeIcon /> {t('เว็บไซต์')}
            </span>
          </div>
        </div>
        <div className="login-intro">
          <p className="login-headline">{t('ดูแล Agent ทุกตัวได้ในที่เดียว')}</p>
          <p>{t('ตั้งค่า Agent, SIP Trunk และผู้ให้บริการ พร้อมทดสอบเสียง')}</p>
        </div>
      </div>

      <main className="login">
        <div className="login-card">
          <h1>{t('เข้าสู่ระบบ')}</h1>
          <p className="muted">{t('ยินดีต้อนรับกลับมา')}</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="email">{t('อีเมล')}</label>
            <div className="login-field" onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}>
              <MailIcon />
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder={t('กรอกอีเมล')}
                value={email}
                aria-invalid={Boolean(error)}
                aria-describedby="login-error"
                onChange={(event) => {
                  setEmail(event.target.value)
                  setError('')
                }}
                required
              />
            </div>

            <label htmlFor="password">{t('รหัสผ่าน')}</label>
            <div className="login-field password-field" onFocus={() => setFocused('password')} onBlur={() => setFocused(null)}>
              <LockIcon />
              <input
                id="password"
                type={isPasswordVisible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder={t('กรอกรหัสผ่าน')}
                value={password}
                aria-invalid={Boolean(error)}
                aria-describedby="login-error"
                onChange={(event) => {
                  setPassword(event.target.value)
                  setError('')
                }}
                required
              />
              <button
                type="button"
                aria-label={isPasswordVisible ? t('ซ่อนรหัสผ่าน') : t('แสดงรหัสผ่าน')}
                onClick={() => setIsPasswordVisible((visible) => !visible)}
              >
                {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>

            <button type="button" className="text-button forgot" onClick={() => showNotice(t('การรีเซ็ตรหัสผ่าน'))}>
              {t('ลืมรหัสผ่าน?')}
            </button>
            <p id="login-error" className="login-error" role="alert">
              {error}
            </p>
            <button type="submit" className="button primary">
              {t('เข้าสู่ระบบ')}
            </button>
          </form>

          <div className="demo-account">
            <p>
              <strong>{t('บัญชีทดลอง')}</strong>
              <br />
              {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
            </p>
            <button type="button" className="button" onClick={fillDemoAccount}>
              {t('กรอกให้')}
            </button>
          </div>

          <p className="divider">{t('หรือดำเนินการต่อด้วย')}</p>
          <div className="social">
            <button type="button" className="button" onClick={() => showNotice(t('การเข้าสู่ระบบด้วย LINE '))}>
              <LineIcon /> LINE
            </button>
            <button type="button" className="button" onClick={() => showNotice(t('การเข้าสู่ระบบด้วย Google '))}>
              <GoogleIcon /> Google
            </button>
          </div>

          <p className="login-notice" role="status">
            {notice}
          </p>
          <p className="center muted">
            {t('ยังไม่มีบัญชี? ')}
            <button type="button" className="text-button" onClick={() => showNotice(t('การสมัครสมาชิก'))}>
              {t('สมัครใช้งาน')}
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}
