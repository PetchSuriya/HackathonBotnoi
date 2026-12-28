import { CHANNELS } from '../data/content'

export function Channels() {
  return (
    <section id="channels" className="container" aria-label="ช่องทางที่รองรับ">
      <ul className="channels">
        {CHANNELS.map((channel) => (
          <li key={channel}>{channel}</li>
        ))}
      </ul>
    </section>
  )
}
