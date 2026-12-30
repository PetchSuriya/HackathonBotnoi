// ภาพหน้าจอจำลองที่วาดด้วยโค้ด ใช้แทนภาพจริงไปก่อน
import type { ReactNode } from 'react'
import { Waveform } from './Waveform'
import { useSeen } from './motion'
import { t } from '../i18n'

function Screen({ children }: { children: ReactNode }) {
  const { ref, seen } = useSeen<HTMLDivElement>()
  return (
    <div ref={ref} className={seen ? 'screen live seen' : 'screen live'} aria-hidden="true">
      {children}
    </div>
  )
}

export function AgentMock() {
  return (
    <Screen>
      <div className="mock-row"><span>{t('ชื่อ')}</span><b>{t('น้องบอทน้อย')}</b></div>
      <div className="mock-row"><span>{t('บทบาท')}</span><b>{t('ดูแลลูกค้า')}</b></div>
      <div className="mock-row"><span>{t('ภาษา')}</span><b>{t('ไทย')}</b></div>
      <div className="mock-row"><span>{t('เสียง')}</span><Waveform bars={16} /></div>
    </Screen>
  )
}

export function KnowledgeMock() {
  return (
    <Screen>
      {['PDF', 'Word', 'Excel'].map((type) => (
        <div key={type} className="mock-row">
          <b className="file-type">{type}</b>
          <span className="skeleton" />
          <span className="tick">✓</span>
        </div>
      ))}
    </Screen>
  )
}

export function TestMock() {
  return (
    <Screen>
      <p className="bubble">{t('สวัสดีค่ะ ให้ช่วยเรื่องไหนดีคะ')}</p>
      <p className="bubble mine">{t('ขอเช็กเบี้ยหน่อย')}</p>
      <div className="bubble"><Waveform bars={14} active /></div>
    </Screen>
  )
}

export function ConnectMock() {
  return (
    <Screen>
      {[t('เบอร์โทร'), 'LINE', t('เว็บไซต์')].map((channel) => (
        <div key={channel} className="mock-row">
          <b>{channel}</b>
          <span className="switch" />
        </div>
      ))}
    </Screen>
  )
}
