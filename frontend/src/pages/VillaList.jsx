import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiGet } from '../api'
import { mad } from '../format'

export default function VillaList() {
  const [villas, setVillas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiGet('/villas')
      .then(setVillas)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading...</p>
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>

  return (
    <>
      <h1>Our villas</h1>
      <div className="grid">
        {villas.map((v) => (
          <Link key={v.id} to={`/villas/${v.slug}`} className="card">
            <div className="photo-placeholder">Photo coming soon</div>
            <div className="card-body">
              <h2>{v.name}</h2>
              <p className="muted">
                {v.bedrooms} bedrooms · up to {v.max_guests} guests
              </p>
              <p className="price">{mad(v.price_per_night)} / night</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}