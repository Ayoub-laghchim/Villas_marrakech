import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiGet } from '../../api'
import { mad } from '../../format'

const iso = (d) => d.toLocaleDateString('en-CA') // YYYY-MM-DD, local time
const now = new Date()
const y = now.getFullYear()
const m = now.getMonth()

const PRESETS = {
  'This month': [iso(new Date(y, m, 1)), iso(new Date(y, m + 1, 0))],
  'This year': [`${y}-01-01`, `${y}-12-31`],
  'Last 12 months': [iso(new Date(y, m - 11, 1)), iso(new Date(y, m + 1, 0))],
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="muted">{label}</div>
    </div>
  )
}

export default function Reports() {
  const [from, setFrom] = useState(PRESETS['This year'][0])
  const [to, setTo] = useState(PRESETS['This year'][1])
  const [res, setRes] = useState({ key: null, data: null, error: null })

  const key = `${from}|${to}`
  const invalid = !from || !to || to < from

  useEffect(() => {
    if (!from || !to || to < from) return
    let ignore = false
    const k = `${from}|${to}`
    apiGet(`/admin/reports?from=${from}&to=${to}`)
      .then((data) => {
        if (!ignore) setRes({ key: k, data, error: null })
      })
      .catch((err) => {
        if (!ignore) setRes({ key: k, data: null, error: err.errors?.to?.[0] || err.message })
      })
    return () => {
      ignore = true
    }
  }, [from, to])

  const current = res.key === key ? res : null
  const loading = !invalid && !current
  const data = current?.data
  const error = current?.error

  return (
    <>
      <h1>Reports</h1>

      <div className="filters no-print">
        {Object.entries(PRESETS).map(([label, [f, t]]) => (
          <button key={label} className="btn-light" onClick={() => { setFrom(f); setTo(t) }}>
            {label}
          </button>
        ))}
      </div>

      <div className="form no-print" style={{ maxWidth: 480 }}>
        <div className="form-grid">
          <label>
            From
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label>
            To
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>
        <div>
          <button onClick={() => window.print()}>Print / save as PDF</button>
        </div>
      </div>

      {invalid && <p className="field-error">The end date must not be before the start date.</p>}
      {loading && <p>Loading...</p>}
      {error && <p className="field-error">{error}</p>}

      {data && (
        <>
          {data.pending_total > 0 && (
            <p className="notice no-print">
              {data.pending_total} request(s) waiting for an answer.{' '}
              <Link to="/admin/reservations">Review them</Link>
            </p>
          )}

          <p className="muted">
            Period: {data.range.from} → {data.range.to} ({data.range.days} days).
            Requests and revenue are counted by arrival date.
          </p>

          <div className="stats">
            <Stat label="Requests" value={data.summary.requests} />
            <Stat label="Confirmed" value={data.summary.confirmed} />
            <Stat label="Pending" value={data.summary.pending} />
            <Stat label="Cancelled" value={data.summary.cancelled} />
            <Stat label="Confirmed revenue" value={mad(data.summary.revenue_confirmed)} />
            <Stat label="Pending revenue (estimate)" value={mad(data.summary.revenue_pending)} />
          </div>

          <h2>By villa</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Villa</th><th>Requests</th><th>Confirmed</th>
                  <th>Nights booked</th><th>Occupancy</th><th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {data.by_villa.map((v) => (
                  <tr key={v.villa_id}>
                    <td>{v.name}</td>
                    <td>{v.requests}</td>
                    <td>{v.confirmed}</td>
                    <td>{v.nights}</td>
                    <td>{v.occupancy}%</td>
                    <td>{mad(v.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>By month</h2>
          {data.by_month.length === 0 ? (
            <p className="muted">No reservations in this period.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Month</th><th>Requests</th><th>Confirmed</th><th>Revenue</th></tr>
                </thead>
                <tbody>
                  {data.by_month.map((r) => (
                    <tr key={r.month}>
                      <td>{r.month}</td>
                      <td>{r.requests}</td>
                      <td>{r.confirmed}</td>
                      <td>{mad(r.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h2>Upcoming arrivals (next 30 days)</h2>
          {data.upcoming.length === 0 ? (
            <p className="muted">No confirmed arrivals in the next 30 days.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Villa</th><th>Guest</th><th>Phone</th><th>Dates</th><th>Guests</th></tr>
                </thead>
                <tbody>
                  {data.upcoming.map((u) => (
                    <tr key={u.id}>
                      <td>{u.villa}</td>
                      <td>{u.guest_name}</td>
                      <td><a href={`tel:${u.phone}`}>{u.phone}</a></td>
                      <td>{u.check_in} → {u.check_out}</td>
                      <td>{u.guests}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  )
}