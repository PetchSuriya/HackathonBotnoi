// ภาพหน้าจอจำลองที่วาดด้วยโค้ด ใช้แทนภาพจริงไปก่อน
import type { ReactNode } from 'react'
import { Waveform } from './Waveform'

function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="screen" aria-hidden="true">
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

export function CallMock() {
  return (
    <Screen>
      <div className="mock-row"><b>สายเข้า</b><span className="tag">กำลังคุย</span></div>
      <Waveform bars={44} active />
      <p className="bubble">สวัสดีค่ะ ต้องการต่ออายุประกันรถใช่ไหมคะ</p>
      <p className="bubble mine">ใช่ครับ</p>
    </Screen>
  )
}

export function AnswerMock() {
  return (
    <Screen>
      <p className="bubble mine">ประกันคุ้มครองอะไรบ้าง</p>
      <div className="document">
        <b className="file-type">PDF</b>
        <span className="skeleton" />
        <span className="skeleton found" />
        <span className="skeleton short" />
      </div>
      <p className="bubble">ตอบจากเอกสารของบริษัทค่ะ</p>
    </Screen>
  )
}

export function AnalysisMock() {
  return (
    <Screen>
      <div className="mock-row"><b>Dashboard</b><span className="tag">ตัวอย่าง</span></div>
      <div className="columns">
        {[38, 52, 46, 68, 60, 82, 74].map((height, i) => (
          <i key={i} style={{ height: `${height}%` }} />
        ))}
      </div>
      <div className="mock-row"><span>ฟังย้อนหลัง</span><Waveform bars={26} /></div>
    </Screen>
  )
}
