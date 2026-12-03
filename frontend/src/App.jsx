import { Link, Route, Routes } from 'react-router-dom'
import VillaList from './pages/VillaList'
import VillaDetail from './pages/VillaDetail'

export default function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="logo">Villa Marrakech</Link>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<VillaList />} />
          <Route path="/villas/:slug" element={<VillaDetail />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  )
}