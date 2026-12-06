import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { apiClientGet, apiClientPost, apiPost, clearClientAuth, getClientToken, getClientUser, setClientAuth } from '../api'
import { mad } from '../format'
import './ClientAccount.css'

function errorMessage(error) {
  return Object.values(error.errors || {}).flat()[0] || error.message
}

export function ClientLogin() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  if (getClientToken()) return <Navigate to="/account" replace />

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const endpoint = mode === 'register' ? '/client/register' : '/client/login'
      const data = await apiPost(endpoint, mode === 'register' ? form : { email: form.email, password: form.password })
      setClientAuth(data)
      navigate('/account', { replace: true })
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setError(null)
  }

  return (
    <main className="client-access-page">
      <div className="client-access-visual">
        <span className="eyebrow">Villas Marrakech · Guest area</span>
        <h1>Your stay,<br /><em>all in one place.</em></h1>
        <p>Sign in to keep track of your reservation requests and stay details.</p>
        <div className="access-visual-note"><span>✳</span> Made for your Marrakech moments</div>
      </div>
      <section className="client-access-card">
        <Link to="/" className="client-back-link">← Back to the website</Link>
        <div className="access-tabs" role="tablist" aria-label="Account access">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Create account</button>
        </div>
        <span className="eyebrow">{mode === 'login' ? 'Welcome back' : 'Join us'}</span>
        <h2>{mode === 'login' ? 'Your account' : 'Create your account'}</h2>
        <p className="access-intro">{mode === 'login' ? 'Sign in to see the requests linked to your account.' : 'A few details and you’ll be ready to plan your stay.'}</p>
        <form className="client-access-form" onSubmit={submit}>
          {mode === 'register' && <label>Name<input name="name" value={form.name} onChange={change} autoComplete="name" required maxLength="255" placeholder="Your full name" /></label>}
          <label>Email address<input type="email" name="email" value={form.email} onChange={change} autoComplete="email" required placeholder="you@example.com" /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={change} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength="8" placeholder="At least 8 characters" /></label>
          {mode === 'register' && <label>Confirm password<input type="password" name="password_confirmation" value={form.password_confirmation} onChange={change} autoComplete="new-password" required minLength="8" placeholder="Type your password again" /></label>}
          {error && <p className="client-access-error" role="alert">{error}</p>}
          <button className="client-primary-button" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in to your account' : 'Create account'}</button>
        </form>
        <p className="client-access-footnote">Are you an administrator? <Link to="/admin/login">Sign in here</Link>.</p>
      </section>
    </main>
  )
}

export function ClientAccount() {
  const navigate = useNavigate()
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const user = getClientUser()

  useEffect(() => {
    let ignore = false
    apiClientGet('/client/reservations')
      .then((items) => { if (!ignore) setReservations(items) })
      .catch((requestError) => { if (!ignore) setError(errorMessage(requestError)) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [])

  if (!getClientToken()) return <Navigate to="/account/login" replace />

  async function signOut() {
    try { await apiClientPost('/client/logout') } catch { /* Local sign-out still applies. */ }
    clearClientAuth()
    navigate('/account/login', { replace: true })
  }

  return (
    <main className="client-account-page">
      <header className="account-welcome">
        <div><span className="eyebrow">Guest account</span><h1>Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1><p>Keep your Marrakech plans close at hand.</p></div>
        <button type="button" className="account-signout" onClick={signOut}>Sign out <span aria-hidden="true">↗</span></button>
      </header>

      <div className="account-section-heading"><div><span className="eyebrow">Your stays</span><h2>Reservation requests</h2></div><Link to="/villas" className="underlined-link">Explore the villas <span aria-hidden="true">↗</span></Link></div>
      {error && <p className="client-account-error" role="alert">{error}</p>}
      {loading ? <p className="account-empty-state">Loading your reservations…</p> : reservations.length ? (
        <div className="account-reservation-list">
          {reservations.map((reservation) => <article className="account-reservation-card" key={reservation.id}>
            <div className="reservation-main"><span className="eyebrow">Request #{reservation.id}</span><h3>{reservation.villa?.name || 'Marrakech villa'}</h3><p>{reservation.check_in} <span aria-hidden="true">→</span> {reservation.check_out}</p></div>
            <div className="reservation-meta"><span>{reservation.guests} {reservation.guests === 1 ? 'guest' : 'guests'}</span><strong>{mad(reservation.total_price)}</strong><span className={`badge ${reservation.status}`}>{reservation.status}</span></div>
            {reservation.villa?.slug && <Link to={`/villas/${reservation.villa.slug}`} className="reservation-view-link">View villa <span aria-hidden="true">↗</span></Link>}
          </article>)}
        </div>
      ) : (
        <div className="account-empty-state"><span className="account-empty-mark" aria-hidden="true">✳</span><h3>Your next stay starts here.</h3><p>Reservations you make while signed in will appear here.</p><Link to="/villas" className="client-primary-button">Browse the villas <span aria-hidden="true">↗</span></Link></div>
      )}

      <section className="account-help-card"><div className="account-help-copy"><span className="eyebrow">A little help</span><h2>We’re here to help plan your stay.</h2><p>Questions about your dates or a villa? Choose whichever way is easiest to reach us.</p></div><div className="account-contact-actions"><a className="account-contact-link" href="mailto:ayoublaghchim33@gmail.com"><span>Email</span><strong>ayoublaghchim33@gmail.com</strong><small>Send us a message <span aria-hidden="true">↗</span></small></a><a className="account-contact-link" href="https://wa.me/212657002286" target="_blank" rel="noreferrer"><span>WhatsApp</span><strong>0657002286</strong><small>Chat with our team <span aria-hidden="true">↗</span></small></a></div></section>
    </main>
  )
}
