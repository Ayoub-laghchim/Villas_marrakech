import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { apiGet, apiPost, clearToken, getToken } from '../../api'
import './AdminLayout.css'

const sections = [
  { to: '/admin/reservations', label: 'Reservations', icon: 'calendar' },
  { to: '/admin/villas', label: 'Villas', icon: 'home' },
  { to: '/admin/users', label: 'Users', icon: 'users' },
  { to: '/admin/reports', label: 'Reports', icon: 'chart' },
]

function SidebarIcon({ name }) {
  const common = { width: 21, height: 21, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

  if (name === 'calendar') return <svg {...common}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h2m4 0h2m-8 4h2m4 0h2" /></svg>
  if (name === 'home') return <svg {...common}><path d="m3 10 9-7 9 7" /><path d="M5.5 9v11h13V9M9 20v-6h6v6" /></svg>
  if (name === 'users') return <svg {...common}><circle cx="9" cy="8" r="3.2" /><path d="M3 20v-1.4a5.4 5.4 0 0 1 10.8 0V20M15 5.3a3.1 3.1 0 0 1 0 5.9m2 3a4.8 4.8 0 0 1 3.9 4.7V20" /></svg>
  if (name === 'chart') return <svg {...common}><path d="M4 20V11m5 9V5m5 15v-7m5 7V8M2.5 20.5h19" /></svg>
  if (name === 'logout') return <svg {...common}><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10m4-4 4-4-4-4m4 4H9" /></svg>
  return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
}

export default function AdminLayout() {
  const navigate = useNavigate()
  const [mobileExpanded, setMobileExpanded] = useState(false)

  useEffect(() => {
    let ignore = false
    apiGet('/user')
      .then((user) => {
        if (!ignore && user?.id) localStorage.setItem('admin_user_id', user.id)
      })
      .catch(() => {})
    return () => { ignore = true }
  }, [])

  if (!getToken()) return <Navigate to="/admin/login" replace />

  async function logout() {
    try {
      await apiPost('/admin/logout')
    } catch {
      /* Local sign-out still applies. */
    }
    clearToken()
    navigate('/admin/login')
  }

  return (
    <div className={`admin-shell${mobileExpanded ? ' admin-shell-expanded' : ''}`}>
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-sidebar-top">
          <Link to="/admin/reservations" className="admin-sidebar-brand" aria-label="Villas Marrakech dashboard">
            <span className="admin-brand-mark">V</span>
            <span className="admin-sidebar-label admin-brand-label">Villas Marrakech</span>
          </Link>
          <button type="button" className="admin-sidebar-toggle" aria-label={mobileExpanded ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={mobileExpanded} onClick={() => setMobileExpanded((expanded) => !expanded)}>
            <SidebarIcon name="menu" />
          </button>
        </div>

        <span className="admin-sidebar-caption admin-sidebar-label">Workspace</span>
        <nav className="admin-sidebar-links">
          {sections.map((section) => <NavLink key={section.to} to={section.to} className={({ isActive }) => `admin-sidebar-link${isActive ? ' active' : ''}`} title={section.label} onClick={() => setMobileExpanded(false)}>
            <SidebarIcon name={section.icon} />
            <span className="admin-sidebar-label">{section.label}</span>
          </NavLink>)}
        </nav>

        <div className="admin-sidebar-bottom">
          <button type="button" className="admin-sidebar-link admin-logout-link" onClick={logout} title="Log out">
            <SidebarIcon name="logout" />
            <span className="admin-sidebar-label">Log out</span>
          </button>
          <span className="admin-sidebar-version admin-sidebar-label">Villas Marrakech · Admin</span>
        </div>
      </aside>

      <main className="admin-workspace">
        <div className="admin-content"><Outlet /></div>
      </main>
    </div>
  )
}
