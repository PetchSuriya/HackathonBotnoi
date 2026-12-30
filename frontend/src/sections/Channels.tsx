import type { ReactNode } from 'react'
import { FacebookIcon, LineIcon, NavIcon } from '../components/Icons'
import { CHANNELS } from '../data/content'

const ICONS: Record<(typeof CHANNELS)[number], ReactNode> = {
  โทรศัพท์: <NavIcon name="phone" />,
  LINE: <LineIcon />,
  Facebook: <FacebookIcon />,
  Website: <NavIcon name="globe" />,
  'Genesys Cloud': <NavIcon name="cloud" />,
  'Developer API': <NavIcon name="code" />,
}

export function Channels() {
  return (
    <section id="channels" className="container" aria-labelledby="channels-lead">
      <div className="channels-row">
        <p id="channels-lead">ออกแบบให้เชื่อมต่อทุกช่องทางของธุรกิจ</p>
        <ul className="channels">
          {CHANNELS.map((channel) => (
            <li key={channel}>
              {ICONS[channel]}
              {channel}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
