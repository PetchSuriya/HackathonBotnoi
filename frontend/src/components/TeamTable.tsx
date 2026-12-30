import type { CSSProperties } from 'react'
import { SEATS } from '../data/members'
import type { Member } from '../data/members'
import { getPhoto, getTone } from './teamTone'
import { Avatar } from './Avatar'
import { NavIcon } from './Icons'
import { t } from '../i18n'

interface TeamTableProps {
  members: Member[]
  selected?: Member
  workspaceName: string
  onSelect: (email: string) => void
  onInvite: () => void
}

/** โต๊ะประชุม เก้าอี้หนึ่งตัวคือหนึ่งที่นั่งของแพ็กเกจ เก้าอี้ว่างตัวแรกใช้เชิญคน */
export function TeamTable({ members, selected, workspaceName, onSelect, onInvite }: TeamTableProps) {
  return (
    <div className="team-room">
      <div className="team-table">
        <p>
          <strong>{workspaceName}</strong>
          <span>
            {t`ใช้ไป ${members.length} / ${SEATS} ที่นั่ง`}
          </span>
        </p>
      </div>
      <ul>
        {Array.from({ length: SEATS }, (_, index) => {
          const member = members[index]
          const style = { '--angle': `${(index / SEATS) * 360 - 90}deg`, '--index': index } as CSSProperties
          if (member)
            return (
              <li key={member.email} style={style}>
                <button type="button" className={`seat ${member.status === t('ใช้งาน') ? '' : 'pending'}`} aria-pressed={member === selected} onClick={() => onSelect(member.email)}>
                  {member.name ? (
                    <Avatar name={member.name} tone={getTone(member)} photo={getPhoto(member)} />
                  ) : (
                    <span className="avatar" aria-hidden="true">
                      <NavIcon name="clock" />
                    </span>
                  )}
                  <strong>{member.name || member.email.split('@')[0]}</strong>
                  <span>{member.name ? member.role : t('รอตอบรับ')}</span>
                </button>
              </li>
            )
          if (index > members.length) return <li key={index} className="seat vacant" style={style} aria-hidden="true"><span className="avatar" /><span>{t('ว่าง')}</span></li>
          return (
            <li key={index} style={style}>
              <button type="button" className="seat invite" onClick={onInvite}>
                <span className="avatar" aria-hidden="true">
                  +
                </span>
                <strong>{t('เชิญสมาชิก')}</strong>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
