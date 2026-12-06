import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './components/PublicLayout'
import Home from './pages/Home'
import { Resources, PublicReports, About } from './pages/SimplePages'
import VillaList from './pages/VillaList'
import VillaDetail from './pages/VillaDetail'
import Login from './pages/admin/Login'
import AdminLayout from './pages/admin/AdminLayout'
import Reservations from './pages/admin/Reservations'
import Reports from './pages/admin/Reports'
import Villas from './pages/admin/Villas'
import Users from './pages/admin/Users'
import { ClientAccount, ClientLogin } from './pages/ClientAccount'

export default function App() {
  return (
    <Routes>
      {/* Visitor pages: top navbar on laptop, sidebar on phone */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route
          path="/villas"
          element={<div className="container"><VillaList /></div>}
        />
        <Route
          path="/villas/:slug"
          element={<div className="container"><VillaDetail /></div>}
        />
        <Route path="/resources" element={<Resources />} />
        <Route path="/reports" element={<PublicReports />} />
        <Route path="/about" element={<About />} />
        <Route path="/account/login" element={<ClientLogin />} />
        <Route path="/account" element={<ClientAccount />} />
        <Route
          path="*"
          element={<div className="container"><p>Page not found.</p></div>}
        />
      </Route>

      {/* Admin pages: no public navbar */}
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="reservations" replace />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="reports" element={<Reports />} />
        <Route path="villas" element={<Villas />} />
        <Route path="users" element={<Users />} />
      </Route>
    </Routes>
  )
}
