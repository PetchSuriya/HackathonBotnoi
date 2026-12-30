import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { Avatar } from '../components/Avatar'
import { ChoiceGroup } from '../components/ChoiceGroup'
import { DeleteDialog } from '../components/DeleteDialog'
import { NavIcon } from '../components/Icons'
import { InviteMemberDialog } from '../components/InviteMemberDialog'
import { getLinkedMode } from '../components/linkedMode'
import { TeamTable } from '../components/TeamTable'
import { getPhoto, getTone } from '../components/teamTone'
import { DEMO_ACCOUNT } from '../data/content'
import { BUSINESS_TYPES, INVITE_ROLES, ROLE_DETAILS, SEATS, loadTeam, saveTeam } from '../data/members'
import type { Role, Team } from '../data/members'
import { TODAY } from '../data/campaigns'
import { loadProfile } from '../data/profile'
import { useReloadOnReturn } from '../data/storage'
import { t } from '../i18n'

/** ชื่อของผู้ใช้ที่ล็อกอินอยู่ มาจากหน้าโปรไฟล์ของฉัน */
function loadCurrentTeam(): Team {
  const team = loadTeam()
  const { name } = loadProfile()
  return { ...team, members: team.members.map((member) => (member.email === DEMO_ACCOUNT.email ? { ...member, name } : member)) }
}

/** Mockup: ไม่มีการส่งอีเมลจริง */
export function Members() {
  useReloadOnReturn()
  const [team, setTeam] = useState(loadCurrentTeam)
  const [selectedEmail, setSelectedEmail] = useState(DEMO_ACCOUNT.email)
  const [inviting, setInviting] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [draft, setDraft] = useState(team.workspace)
  const [error, setError] = useState('')
  const panel = useRef<HTMLHeadingElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const { members, workspace, activity } = team
  const selected = members.find((member) => member.email === selectedEmail) ?? members[0]

  useEffect(() => saveTeam(team), [team])

  /** ทุกการเปลี่ยนแปลงลงบันทึกกิจกรรมด้วย */
  const update = (change: Partial<Team>, action: string) =>
    setTeam({ ...team, ...change, activity: [{ id: activity.length + 1, time: t('เมื่อสักครู่'), who: members[0].name, action }, ...activity] })

  const removeSelected = (action: string) => {
    update({ members: members.filter((member) => member !== selected) }, action)
    setSelectedEmail(members[0].email)
    requestAnimationFrame(() => panel.current?.focus())
  }

  return (
    <AppShell page={t('ทีมและองค์กร')} mode={getLinkedMode()} width="fluid">
      {(notify) => (
        <>
          <p className="row muted">
            {t('ทีมและองค์กร')} <span className="tag">{t('ข้อมูลจำลอง')}</span>
          </p>
          <div className="page-head">
            <h1>{t('ทีมและองค์กร')}</h1>
            <p className="muted">{t('ดูว่าใครอยู่ในทีมและทำอะไรได้บ้าง ส่วนเรื่องของคุณเองอยู่ใน “โปรไฟล์ของฉัน”')}</p>
          </div>

          <div className="calls-container">
            <div className="team">
              <section aria-label={t('สมาชิก')}>
                <TeamTable members={members} selected={selected} workspaceName={workspace.name} onSelect={setSelectedEmail} onInvite={() => setInviting(true)} />
                {members.length >= SEATS && (
                  <p className="setup-warning team-full">
                    {t('ที่นั่งเต็มแล้ว ยกเลิกคำเชิญที่ยังไม่ตอบรับ หรือเลือกแพ็กเกจที่ใหญ่ขึ้น')} <a href="/billing.html">{t('ดูแพ็กเกจ')}</a>
                  </p>
                )}
              </section>

              <section className="team-card member-card" aria-labelledby="member-heading">
                {selected.name ? (
                  <Avatar name={selected.name} tone={getTone(selected)} photo={getPhoto(selected)} />
                ) : (
                  <span className="avatar" aria-hidden="true">
                    <NavIcon name="clock" />
                  </span>
                )}
                <h2 ref={panel} id="member-heading" tabIndex={-1}>
                  {selected.name || t('รอตอบรับคำเชิญ')}
                </h2>
                <p className="muted">{selected.email}</p>
                <div className="member-role">
                  <h3>{t('บทบาท')}</h3>
                  {selected.role === 'Owner' ? (
                    <p>
                      <strong>Owner</strong> · {ROLE_DETAILS.Owner}
                    </p>
                  ) : (
                    <>
                      <ChoiceGroup
                        label={t`บทบาทของ ${selected.name || selected.email}`}
                        options={INVITE_ROLES.map((role) => ({ id: role, label: role }))}
                        value={selected.role}
                        onChange={(id) => {
                          if (id === selected.role) return
                          update(
                            { members: members.map((member) => (member === selected ? { ...member, role: id as Role } : member)) },
                            t`เปลี่ยนบทบาท ${selected.name || selected.email} เป็น ${id}`,
                          )
                          notify(t`${selected.name || selected.email} เป็น ${id} แล้ว`)
                        }}
                      />
                      <p>{ROLE_DETAILS[selected.role]}</p>
                    </>
                  )}
                </div>
                {selected.email === DEMO_ACCOUNT.email ? (
                  <a className="button" href="/profile.html">
                    {t('แก้โปรไฟล์ของฉัน')}
                  </a>
                ) : selected.status === t('รอตอบรับ') ? (
                  <button
                    type="button"
                    className="button"
                    onClick={() => {
                      removeSelected(t`ยกเลิกคำเชิญ ${selected.email}`)
                      notify(t`ยกเลิกคำเชิญ ${selected.email} แล้ว`)
                    }}
                  >
                    {t('ยกเลิกคำเชิญ')}
                  </button>
                ) : (
                  <button type="button" className="button" onClick={() => setRemoving(true)}>
                    {t('นำออกจากทีม')}
                  </button>
                )}
              </section>

              <section className="team-card" aria-labelledby="workspace-heading">
                <h2 id="workspace-heading">{t('ข้อมูลองค์กร (Workspace)')}</h2>
                <form
                  noValidate
                  onSubmit={(event: FormEvent) => {
                    event.preventDefault()
                    const name = draft.name.trim()
                    if (!name) {
                      setError(t('กรุณาใส่ชื่อองค์กร'))
                      nameInput.current?.focus()
                      return
                    }
                    setDraft({ ...draft, name })
                    update({ workspace: { ...draft, name } }, t('แก้ข้อมูลองค์กร'))
                    notify(t('บันทึกข้อมูลองค์กรแล้ว'))
                  }}
                >
                  <label className="field">
                    {t('ชื่อองค์กร')}
                    <input
                      ref={nameInput}
                      type="text"
                      maxLength={40}
                      autoComplete="organization"
                      value={draft.name}
                      aria-invalid={Boolean(error)}
                      aria-describedby="workspace-error"
                      onChange={(event) => {
                        setDraft({ ...draft, name: event.target.value })
                        setError('')
                      }}
                    />
                  </label>
                  <p id="workspace-error" className="field-error" role="alert">
                    {error}
                  </p>
                  <label className="field">
                    {t('ประเภทธุรกิจ')}
                    <select value={draft.business} onChange={(event) => setDraft({ ...draft, business: event.target.value })}>
                      {BUSINESS_TYPES.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </label>
                  <button type="submit" className="button primary" disabled={draft.name === workspace.name && draft.business === workspace.business}>
                    {t('บันทึก')}
                  </button>
                </form>
              </section>

              <section className="team-card" aria-labelledby="activity-heading">
                <h2 id="activity-heading">{t('บันทึกกิจกรรม (Audit log)')}</h2>
                <p className="muted">{t('ใครทำอะไร เมื่อไร ลบหรือแก้ไม่ได้')}</p>
                <ol className="activity" tabIndex={0} aria-label={t('บันทึกกิจกรรม')}>
                  {activity.map((entry) => (
                    <li key={entry.id}>
                      <p>
                        <strong>{entry.who}</strong> {entry.action}
                      </p>
                      <p className="muted">{entry.time}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>

          {inviting && (
            <InviteMemberDialog
              existingEmails={members.map((member) => member.email)}
              onCancel={() => setInviting(false)}
              onInvite={(email, role) => {
                update({ members: [...members, { email, name: '', role, status: t('รอตอบรับ'), invited: TODAY }] }, t`เชิญ ${email} เป็น ${role}`)
                setSelectedEmail(email)
                setInviting(false)
                notify(t`เพิ่มคำเชิญ ${email} แล้ว (จำลอง ไม่ได้ส่งอีเมลจริง)`)
                requestAnimationFrame(() => panel.current?.focus())
              }}
            />
          )}
          {removing && (
            <DeleteDialog
              name={selected.name}
              confirmLabel={t('นำออกจากทีม')}
              onCancel={() => setRemoving(false)}
              onConfirm={() => {
                setRemoving(false)
                removeSelected(t`นำ ${selected.name} ออกจากทีม`)
                notify(t`นำ ${selected.name} ออกจากทีมแล้ว`)
              }}
            >
              {t('คนนี้จะเข้าใช้งานองค์กรนี้ไม่ได้ทันที')}
            </DeleteDialog>
          )}
        </>
      )}
    </AppShell>
  )
}
