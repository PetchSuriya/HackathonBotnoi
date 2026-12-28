import type { TranscriptLine } from '../data/content'

export function Transcript({ lines }: { lines: TranscriptLine[] }) {
  return (
    <div className="transcript">
      {lines.map((line, index) => (
        <p key={index}>
          <strong>{line.speaker}</strong>
          <span>{line.text}</span>
        </p>
      ))}
    </div>
  )
}
