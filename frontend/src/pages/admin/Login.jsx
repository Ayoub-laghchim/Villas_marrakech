import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiPost, setToken } from '../../api'
import './Login.css'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const data = await apiPost('/login', { email, password })
      setToken(data.token, data.user)
      navigate('/admin/reservations')
    } catch (err) {
      setError(err.errors?.email?.[0] || err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <aside className="login-side">
        <Link to="/" className="login-brand">
          {/* Replace with <img src="/logo.png" alt="Logo" /> when you have the logo */}
          Villas Marrakech
        </Link>
        <div className="login-welcome">
          <h2>Welcome back</h2>
          <p>
            Manage your villas, photos and reservation requests, and follow
            your reports, all in one place.
          </p>
        </div>
        <p className="login-copy">© {new Date().getFullYear()} Villas Marrakech</p>
      </aside>

      <main className="login-main">
        <Link to="/" className="login-back">← Back to website</Link>

        <div className="login-card">
          <div className="login-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </div>
          <h1>Admin login</h1>
          <p className="login-sub">Sign in to access your dashboard.</p>

          <form onSubmit={submit} className="login-form">
            <label className="login-field">
              <span>Email</span>
              <div className="login-input">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="username"
                  required
                />
              </div>
            </label>

            <label className="login-field">
              <span>Password</span>
              <div className="login-input">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="login-eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            {error && <p className="login-error" role="alert">{error}</p>}

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p className="login-client-link">Here for a stay? <Link to="/account/login">Sign in to your guest account</Link></p>
        </div>
      </main>
    </div>
  )
}
