import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { Avatar } from '../components/Avatar'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { Dialog } from '../components/Dialog'
import { NavIcon } from '../components/Icons'
import { getLinkedMode } from '../components/linkedMode'
import { Logo } from '../components/Logo'
import { PhotoPicker } from '../components/PhotoPicker'
import { Switch } from '../components/SimCard'
import { useTheme } from '../components/theme'
import type { Theme } from '../components/theme'
import { TwoFactorDialog } from '../components/TwoFactorDialog'
import { DEMO_ACCOUNT } from '../data/content'
import { loadTeam } from '../data/members'
import { parsePhone } from '../data/outbound'
import { ALERTS, AVATAR_TONES, loadProfile, saveProfile } from '../data/profile'
import { useReloadOnReturn } from '../data/storage'
import { SITE_LANGUAGES, language, t } from '../i18n'
import type { Language } from '../i18n'
import { changeLanguage } from '../i18n/stored'

/** Mockup: เรื่องส่วนตัวของคนที่ล็อกอินอยู่ บัตรด้านซ้ายเปลี่ยนตามค่าที่กำลังแก้ */
export function ProfilePage() {
  useReloadOnReturn()
  const [profile, setProfile] = useState(loadProfile)
  const [{ workspace, members }] = useState(loadTeam)
  const [draft, setDraft] = useState({ name: profile.name, phone: profile.phone, tone: profile.tone, photo: profile.photo })
  const [errors, setErrors] = useState({ name: '', phone: '' })
  const [theme, setTheme] = useTheme()
  const [dialog, setDialog] = useState<'enable' | 'disable' | null>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const phoneInput = useRef<HTMLInputElement>(null)
  const role = members.find((member) => member.email === DEMO_ACCOUNT.email)?.role
  const changed = draft.name !== profile.name || draft.phone !== profile.phone || draft.tone !== profile.tone || draft.photo !== profile.photo

  useEffect(() => saveProfile(profile), [profile])
  // เนื้อหาเพิ่งวาดเสร็จ เบราว์เซอร์จึงเลื่อนไปตาม # ให้เองไม่ได้
  useEffect(() => {
    if (window.location.hash === '#alerts') document.getElementById('alerts')?.scrollIntoView()
  }, [])

  return (
    <AppShell page={t('โปรไฟล์ของฉัน')} mode={getLinkedMode()} width="fluid">
      {(notify) => (
        <>
          <p className="row muted">
            {t('โปรไฟล์ของฉัน')} <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="page-head">
            <h1>{t('โปรไฟล์ของฉัน')}</h1>
            <p className="muted">{t('ตั้งค่าเฉพาะของคุณ คนอื่นในทีมไม่ได้รับผลด้วย')}</p>
          </div>

          <div className="calls-container">
            <div className="profile">
              <div className="badge-hanger">
                <div className="id-badge">
                  <Logo />
                  <Avatar name={draft.name} tone={draft.tone} photo={draft.photo} />
                  <p className="badge-name">{draft.name.trim() || t('ชื่อของคุณ')}</p>
                  <p>
                    {role} · {workspace.name}
                  </p>
                  <p className="badge-email">{DEMO_ACCOUNT.email}</p>
                  <p className={profile.twoFactor ? 'badge-seal on' : 'badge-seal'}>
                    <NavIcon name={profile.twoFactor ? 'check' : 'key'} />
                    {profile.twoFactor ? t('ยืนยัน 2 ขั้นแล้ว') : t('ยังไม่เปิด 2FA')}
                  </p>
                </div>
              </div>

              <div className="profile-cards">
                <section className="team-card" aria-labelledby="about-heading">
                  <h2 id="about-heading">{t('ข้อมูลของฉัน')}</h2>
                  <form
                    noValidate
                    onSubmit={(event: FormEvent) => {
                      event.preventDefault()
                      const name = draft.name.trim()
                      const phone = draft.phone.trim()
                      const problems = {
                        name: name ? '' : t('กรุณาใส่ชื่อ'),
                        phone: phone && !parsePhone(phone) ? t('ใส่เบอร์ไทยให้ครบ เช่น 081 000 0101') : '',
                      }
                      setErrors(problems)
                      if (problems.name) return nameInput.current?.focus()
                      if (problems.phone) return phoneInput.current?.focus()
                      setDraft({ ...draft, name, phone })
                      setProfile({ ...profile, ...draft, name, phone })
                      notify(t('บันทึกโปรไฟล์แล้ว'))
                    }}
                  >
                    <PhotoPicker photo={draft.photo} onChange={(photo) => setDraft((current) => ({ ...current, photo }))} />
                    <div className="profile-fields">
                      <div>
                        <label className="field">
                          {t('ชื่อที่ทีมเห็น')}
                          <input
                            ref={nameInput}
                            type="text"
                            maxLength={40}
                            autoComplete="name"
                            value={draft.name}
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby="name-error"
                            onChange={(event) => {
                              setDraft({ ...draft, name: event.target.value })
                              setErrors({ ...errors, name: '' })
                            }}
                          />
                        </label>
                        <p id="name-error" className="field-error" role="alert">
                          {errors.name}
                        </p>
                      </div>
                      <div>
                        <label className="field">
                          {t('เบอร์โทร (ไม่บังคับ)')}
                          <input
                            ref={phoneInput}
                            type="tel"
                            autoComplete="tel"
                            value={draft.phone}
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby="phone-error"
                            onChange={(event) => {
                              setDraft({ ...draft, phone: event.target.value })
                              setErrors({ ...errors, phone: '' })
                            }}
                          />
                        </label>
                        <p id="phone-error" className="field-error" role="alert">
                          {errors.phone}
                        </p>
                      </div>
                    </div>
                    {/* สีเห็นเฉพาะตอนใช้ตัวอักษร */}
                    {!draft.photo && (
                      <fieldset className="tone-picker">
                        <legend>{t('สีประจำตัว')}</legend>
                        {AVATAR_TONES.map((tone) => (
                          <label key={tone.id} className={`tone-${tone.id}`} title={tone.label}>
                            <input type="radio" name="tone" aria-label={tone.label} checked={draft.tone === tone.id} onChange={() => setDraft({ ...draft, tone: tone.id })} />
                          </label>
                        ))}
                      </fieldset>
                    )}
                    <button type="submit" className="button primary" disabled={!changed}>
                      {t('บันทึก')}
                    </button>
                  </form>
                </section>

                <section className="team-card" aria-labelledby="security-heading">
                  <h2 id="security-heading">{t('ความปลอดภัย')}</h2>
                  <Switch
                    label={t('ยืนยัน 2 ขั้น (2FA)')}
                    name={t('ยืนยัน 2 ขั้น (2FA)')}
                    checked={profile.twoFactor}
                    onChange={(on) => setDialog(on ? 'enable' : 'disable')}
                  />
                  <p className="muted">
                    {profile.twoFactor ? t('ตอนเข้าสู่ระบบต้องใส่รหัสจากมือถือด้วย คนที่รู้รหัสผ่านอย่างเดียวจะเข้าไม่ได้') : t('แนะนำให้เปิด ถ้ารหัสผ่านหลุด คนอื่นก็ยังเข้าบัญชีไม่ได้')}
                  </p>
                </section>

                <section className="team-card" aria-labelledby="look-heading">
                  <h2 id="look-heading">{t('ธีมและภาษา')}</h2>
                  <div className="look-choices">
                    <p>{t('ธีม')}</p>
                    <ChoiceGroup label={t('ธีม')} options={[{ id: 'light', label: t('สว่าง') }, { id: 'dark', label: t('มืด') }]} value={theme} onChange={(id) => setTheme(id as Theme)} />
                    <p>{t('ภาษา')}</p>
                    <ChoiceGroup label={t('ภาษา')} options={SITE_LANGUAGES} value={language} onChange={(id) => changeLanguage(id as Language)} />
                  </div>
                </section>

                <section id="alerts" className="team-card" aria-labelledby="alerts-heading">
                  <h2 id="alerts-heading">{t('อยากให้เตือนเรื่องอะไร')}</h2>
                  <p className="muted">{t('เปลี่ยนแล้วบันทึกให้ทันที')}</p>
                  <ul className="alert-list">
                    {ALERTS.map((alert) => {
                      const setting = profile.alerts[alert.id]
                      const set = (change: Partial<typeof setting>) => setProfile({ ...profile, alerts: { ...profile.alerts, [alert.id]: { ...setting, ...change } } })
                      return (
                        <li key={alert.id}>
                          <div>
                            <strong>{alert.label}</strong>
                            <p className="muted">{alert.detail}</p>
                          </div>
                          <Switch label={t('ในระบบ')} name={t`${alert.label} ในระบบ`} checked={setting.app} onChange={(app) => set({ app })} />
                          <Switch label={t('อีเมล')} name={t`${alert.label} ทางอีเมล`} checked={setting.email} onChange={(email) => set({ email })} />
                        </li>
                      )
                    })}
                  </ul>
                </section>
              </div>
            </div>
          </div>

          {dialog === 'enable' && (
            <TwoFactorDialog
              onCancel={() => setDialog(null)}
              onDone={() => {
                setProfile({ ...profile, twoFactor: true })
                setDialog(null)
                notify(t('เปิดการยืนยัน 2 ขั้นแล้ว (จำลอง)'))
              }}
            />
          )}
          {dialog === 'disable' && (
            <Dialog title={t('ปิดการยืนยัน 2 ขั้นไหม?')} onClose={() => setDialog(null)}>
              <p>{t('หลังปิด ใครที่รู้รหัสผ่านของคุณจะเข้าบัญชีได้ทันที')}</p>
              <div className="dialog-actions">
                <button type="button" className="button" onClick={() => setDialog(null)}>
                  {t('เปิดไว้เหมือนเดิม')}
                </button>
                <button
                  type="button"
                  className="button danger"
                  onClick={() => {
                    setProfile({ ...profile, twoFactor: false })
                    setDialog(null)
                    notify(t('ปิดการยืนยัน 2 ขั้นแล้ว (จำลอง)'))
                  }}
                >
                  {t('ปิด 2FA')}
                </button>
              </div>
            </Dialog>
          )}
        </>
      )}
    </AppShell>
  )
}
