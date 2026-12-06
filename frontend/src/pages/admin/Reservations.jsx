import { useEffect, useState } from 'react'
import { apiGet, apiPatch } from '../../api'
import { mad } from '../../format'

const FILTERS = ['all', 'pending', 'confirmed', 'cancelled']
const day = (d) => d.slice(0, 10)

export default function Reservations() {
  const [filter, setFilter] = useState('all')
  const [data, setData] = useState({ filter: null, items: [] })
  const [error, setError] = useState(null)

  // Loading = the data on screen belongs to a different filter
  const loading = data.filter !== filter
  const items = loading ? [] : data.items

  useEffect(() => {
    let ignore = false
    const qs = filter === 'all' ? '' : `?status=${filter}`
    apiGet(`/admin/reservations${qs}`)
      .then((list) => {
        if (ignore) return
        setData({ filter, items: list })
        setError(null)
      })
      .catch((err) => {
        if (ignore) return
        setData({ filter, items: [] })
        setError(err.message)
      })
    return () => {
      ignore = true
    }
  }, [filter])

  function changeFilter(f) {
    setError(null)
    setFilter(f)
  }

  async function setStatus(id, status) {
    try {
      const updated = await apiPatch(`/admin/reservations/${id}`, { status })
      setData((d) => ({
        ...d,
        items:
          filter === 'all'
            ? d.items.map((r) => (r.id === id ? updated : r))
            : d.items.filter((r) => r.id !== id),
      }))
      setError(null)
    } catch (err) {
      setError(err.errors?.status?.[0] || err.message)
    }
  }

  function cancel(id) {
    if (window.confirm('Cancel this reservation?')) setStatus(id, 'cancelled')
  }

  return (
    <>
      <h1>Reservations</h1>

      <div className="filters">
        {FILTERS.map((f) => (
          <button key={f} className={filter === f ? '' : 'btn-light'} onClick={() => changeFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {error && <p className="field-error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && items.length === 0 && <p className="muted">No reservations here.</p>}

      {items.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th><th>Villa</th><th>Guest</th><th>Dates</th>
                <th>Guests</th><th>Total</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.villa?.name}</td>
                  <td>
                    {r.guest_name}<br />
                    <a href={`mailto:${r.email}`}>{r.email}</a><br />
                    <a href={`tel:${r.phone}`}>{r.phone}</a>
                    {r.notes && <p className="muted">“{r.notes}”</p>}
                  </td>
                  <td>{day(r.check_in)} → {day(r.check_out)}</td>
                  <td>{r.guests}</td>
                  <td>{mad(r.total_price)}</td>
                  <td><span className={`badge ${r.status}`}>{r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span></td>
                  <td>
                    {r.status === 'pending' && (
                      <button className="btn-sm" onClick={() => setStatus(r.id, 'confirmed')}>Confirm</button>
                    )}{' '}
                    {r.status !== 'cancelled' && (
                      <button className="btn-sm btn-danger" onClick={() => cancel(r.id)}>Cancel</button>
                    )}
                    {r.status === 'cancelled' && (
                      <button className="btn-sm btn-light" onClick={() => setStatus(r.id, 'pending')}>Restore</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
