import { SITE_LANGUAGES, language, t } from '../i18n'
import type { Language } from '../i18n'
import { changeLanguage } from '../i18n/stored'
import { GlobeIcon } from './Icons'

/** ปุ่มเปลี่ยนภาษาของหน้าที่ยังไม่เข้าสู่ระบบ หน้าอื่นเปลี่ยนที่โปรไฟล์ */
export function LanguageButton() {
  return (
    <span className="language" title={t('เปลี่ยนภาษา')}>
      <GlobeIcon />
      <select aria-label={t('ภาษาของเว็บไซต์')} value={language} onChange={(event) => changeLanguage(event.target.value as Language)}>
        {SITE_LANGUAGES.map(({ id, label }) => (
          <option key={id} value={id} lang={id}>
            {label}
          </option>
        ))}
      </select>
    </span>
  )
}
