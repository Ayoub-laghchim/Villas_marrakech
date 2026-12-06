import { useEffect, useState } from 'react'
import { apiClientPost, apiGet, apiPost, getClientToken, getClientUser } from '../api'
import { mad } from '../format'

const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD, local time

const empty = {
  guest_name: '', email: '', phone: '',
  check_in: '', check_out: '', guests: 1, notes: '',
}

export default function BookingForm({ villa }) {
  const [form, setForm] = useState(empty)
  const [booked, setBooked] = useState([])
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    const client = getClientUser()
    if (getClientToken() && client) {
      setForm((current) => ({ ...current, guest_name: client.name || '', email: client.email || '' }))
    }
  }, [])

  useEffect(() => {
    apiGet(`/villas/${villa.slug}/availability`).then(setBooked).catch(() => {})
  }, [villa.slug, result])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })
  const fieldError = (f) => errors[f] && <p className="field-error">{errors[f][0]}</p>

  async function submit(e) {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    try {
      const sendRequest = getClientToken() ? apiClientPost : apiPost
      const data = await sendRequest(`/villas/${villa.slug}/reservations`, {
        ...form,
        guests: Number(form.guests),
      })
      setResult(data)
      setForm(empty)
    } catch (err) {
      setErrors(
        Object.keys(err.errors).length ? err.errors : { form: [err.message] }
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    return (
      <section className="booking">
        <h2>Request sent</h2>
        <p>
          Reservation #{result.id}: {result.nights} nights, estimated total{' '}
          <strong>{mad(result.total_price)}</strong>.
        </p>
        <p className="muted">
          Status: {result.status}. The owner will contact you to confirm.
        </p>
        <button onClick={() => setResult(null)}>Make another request</button>
      </section>
    )
  }

  return (
    <section className="booking">
      <h2>Request a reservation</h2>

      {booked.length > 0 && (
        <div className="muted">
          <p>Already booked:</p>
          <ul>
            {booked.map((b) => (
              <li key={b.check_in}>{b.check_in} → {b.check_out}</li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={submit} className="form">
        <label>
          Check-in
          <input type="date" min={today} value={form.check_in}
                 onChange={set('check_in')} required />
        </label>
        {fieldError('check_in')}

        <label>
          Check-out
          <input type="date" min={form.check_in || today} value={form.check_out}
                 onChange={set('check_out')} required />
        </label>
        {fieldError('check_out')}

        <label>
          Guests (max {villa.max_guests})
          <input type="number" min="1" max={villa.max_guests} value={form.guests}
                 onChange={set('guests')} required />
        </label>
        {fieldError('guests')}

        <label>
          Full name
          <input value={form.guest_name} onChange={set('guest_name')} required />
        </label>
        {fieldError('guest_name')}

        <label>
          Email
          <input type="email" value={form.email} onChange={set('email')} required />
        </label>
        {fieldError('email')}

        <label>
          Phone / WhatsApp
          <input value={form.phone} onChange={set('phone')} required />
        </label>
        {fieldError('phone')}

        <label>
          Notes (optional)
          <textarea rows="3" value={form.notes} onChange={set('notes')} />
        </label>
        {fieldError('notes')}

        {fieldError('form')}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send request'}
        </button>
        <p className="muted">The total price is calculated when you send the request.</p>
      </form>
    </section>
  )
}
