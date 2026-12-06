import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { apiPost, clearToken, getToken } from '../../api'

export default function AdminLayout() {
  const navigate = useNavigate()

  if (!getToken()) return <Navigate to="/admin/login" replace />

  async function logout() {
    try {
      await apiPost('/admin/logout')
    } catch {
      /* ignore: we clear the token anyway */
    }
    clearToken()
    navigate('/admin/login')
  }

  return (
    <>
      <nav className="admin-nav">
        <Link to="/admin/reservations">Reservations</Link>
        <Link to="/admin/villas">Villas</Link>
        <Link to="/admin/reports">Reports</Link>
        <button onClick={logout}>Log out</button>
      </nav>
      <Outlet />
    </>
  )
}