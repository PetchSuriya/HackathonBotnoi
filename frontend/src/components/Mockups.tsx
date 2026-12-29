// ภาพหน้าจอจำลองที่วาดด้วยโค้ด ใช้แทนภาพจริงไปก่อน
import type { ReactNode } from 'react'
import { Waveform } from './Waveform'
import { useSeen } from './motion'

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
      <div className="mock-row"><span>ชื่อ</span><b>น้องบอทน้อย</b></div>
      <div className="mock-row"><span>บทบาท</span><b>ดูแลลูกค้า</b></div>
      <div className="mock-row"><span>ภาษา</span><b>ไทย</b></div>
      <div className="mock-row"><span>เสียง</span><Waveform bars={16} /></div>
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
      <p className="bubble">สวัสดีค่ะ ให้ช่วยเรื่องไหนดีคะ</p>
      <p className="bubble mine">ขอเช็กเบี้ยหน่อย</p>
      <div className="bubble"><Waveform bars={14} active /></div>
    </Screen>
  )
}

export function ConnectMock() {
  return (
    <Screen>
      {['เบอร์โทร', 'LINE', 'เว็บไซต์'].map((channel) => (
        <div key={channel} className="mock-row">
          <b>{channel}</b>
          <span className="switch" />
        </div>
      ))}
    </Screen>
  )
}
