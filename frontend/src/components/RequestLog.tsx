import { useState } from 'react'
import { REQUESTS } from '../data/developers'
import { ChoiceGroup } from './ChoiceGroup'

const FILTERS = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'success', label: 'สำเร็จ' },
  { id: 'failed', label: 'ผิดพลาด' },
]
const getOutcome = (status: number) => (status < 400 ? 'success' : 'failed')

export function RequestLog() {
  const [filter, setFilter] = useState('all')
  const shown = REQUESTS.filter((request) => filter === 'all' || getOutcome(request.status) === filter)

  return (
    <section aria-labelledby="log-heading">
      <div className="row between dev-head">
        <h2 id="log-heading">Request Log</h2>
        <ChoiceGroup label="ผลลัพธ์" options={FILTERS} value={filter} onChange={setFilter} />
      </div>
      <table className="data-table log-table">
        <caption className="visually-hidden">Request ล่าสุด</caption>
        <thead>
          <tr>
            <th scope="col">Request</th>
            <th scope="col">สถานะ</th>
            <th scope="col" className="wide-only">เวลาตอบ</th>
            <th scope="col">เมื่อ</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((request) => (
            <tr key={request.id}>
              <th scope="row">
                {request.method} <code>{request.path}</code>
              </th>
              <td>
                <span className={`result ${getOutcome(request.status)}`}>
                  <i />
                  {request.status} {request.status < 400 ? 'สำเร็จ' : 'ผิดพลาด'}
                </span>
              </td>
              <td className="wide-only">{request.milliseconds} ms</td>
              <td>{request.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
