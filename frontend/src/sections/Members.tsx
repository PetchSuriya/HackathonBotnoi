import { useRef, useState } from 'react'
import { AccountNav } from '../components/AccountNav'
import { AppShell } from '../components/AppShell'
import { InviteMemberDialog } from '../components/InviteMemberDialog'
import type { Mode } from '../components/Sidebar'
import { INITIAL_MEMBERS, SEATS } from '../data/members'

/** Mockup: ไม่มีการส่งอีเมลจริง รีเฟรชแล้วกลับเป็นค่าเดิม */
export function Members({ mode = 'voice' }: { mode?: Mode }) {
  const [members, setMembers] = useState(INITIAL_MEMBERS)
  const [inviting, setInviting] = useState(false)
  const inviteButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const full = members.length >= SEATS

  return (
    <AppShell mode={mode} page="บัญชี">
      {(notify) => (
        <>
          <p className="row muted">
            บัญชี <span className="tag">ข้อมูลจำลอง</span>
          </p>
          <h1>บัญชี</h1>

          <div className="calls-container">
            <div className="account">
              <AccountNav mode={mode} current="สมาชิก" notify={notify} />

              <section className="account-content" aria-labelledby="members-heading">
                <div className="row between members-head">
                  <div>
                    <h2 ref={heading} id="members-heading" tabIndex={-1}>
                      สมาชิก
                    </h2>
                    <p className="muted">
                      ใช้ไป {members.length} / {SEATS} ที่นั่ง (รวมคำเชิญที่รอตอบรับ)
                    </p>
                  </div>
                  <button ref={inviteButton} type="button" className="button primary" disabled={full} onClick={() => setInviting(true)}>
                    + เชิญทางอีเมล
                  </button>
                </div>
                {full && (
                  <p className="setup-warning members-full">
                    ที่นั่งเต็มแล้ว ยกเลิกคำเชิญที่ยังไม่ตอบรับ หรือเลือกแพ็กเกจที่ใหญ่ขึ้น
                    <a href="/billing.html">ดูแพ็กเกจ</a>
                  </p>
                )}

                <table className="data-table member-table">
                  <caption className="visually-hidden">สมาชิก</caption>
                  <thead>
                    <tr>
                      <th scope="col">ชื่อ</th>
                      <th scope="col" className="wide-only">อีเมล</th>
                      <th scope="col" className="wide-only">บทบาท</th>
                      <th scope="col">สถานะ</th>
                      <th scope="col">
                        <span className="visually-hidden">การจัดการ</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((member) => (
                      <tr key={member.email}>
                        <th scope="row">
                          {member.name || '–'}
                          <span className="narrow-only muted">
                            {member.role}
                            <br />
                            {member.email}
                          </span>
                        </th>
                        <td className="wide-only">{member.email}</td>
                        <td className="wide-only">{member.role}</td>
                        <td>
                          <span className={`result ${member.status === 'ใช้งาน' ? 'success' : 'draft'}`}>
                            <i />
                            {member.status}
                          </span>
                        </td>
                        <td>
                          {member.status === 'รอตอบรับ' ? (
                            <button
                              type="button"
                              className="text-button"
                              aria-label={`ยกเลิกคำเชิญ ${member.email}`}
                              onClick={() => {
                                setMembers(members.filter((item) => item !== member))
                                notify(`ยกเลิกคำเชิญ ${member.email} แล้ว`)
                                requestAnimationFrame(() => inviteButton.current?.focus())
                              }}
                            >
                              ยกเลิก
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>
          </div>

          {inviting && (
            <InviteMemberDialog
              existingEmails={members.map((member) => member.email)}
              onCancel={() => setInviting(false)}
              onInvite={(email, role) => {
                setMembers([...members, { email, name: '', role, status: 'รอตอบรับ' }])
                setInviting(false)
                notify(`เพิ่มคำเชิญ ${email} แล้ว (จำลอง ไม่ได้ส่งอีเมลจริง)`)
                // ที่นั่งเต็มแล้วปุ่มเชิญจะกดไม่ได้ จึงย้ายโฟกัสไปหัวข้อแทน
                if (members.length + 1 >= SEATS) requestAnimationFrame(() => heading.current?.focus())
              }}
            />
          )}
        </>
      )}
    </AppShell>
  )
}
