import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiGet } from '../api'
import { mad } from '../format'
import BookingForm from '../components/BookingForm'

export default function VillaDetail() {
  const { slug } = useParams()
  const [villa, setVilla] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    setVilla(null)
    setError(null)
    apiGet(`/villas/${slug}`)
      .then(setVilla)
      .catch((err) => setError(err.message))
  }, [slug])

  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>
  if (!villa) return <p>Loading...</p>

  return (
    <>
      <p><Link to="/">← All villas</Link></p>
      <h1>{villa.name}</h1>
      <div className="photo-placeholder big">Photos coming soon</div>

      <p>{villa.description}</p>

      <ul className="tags">
        <li>{villa.bedrooms} bedrooms</li>
        <li>{villa.bathrooms} bathrooms</li>
        <li>Up to {villa.max_guests} guests</li>
        {villa.amenities?.map((a) => <li key={a}>{a}</li>)}
      </ul>

      <p className="price">{mad(villa.price_per_night)} / night</p>
      {villa.price_per_month && (
        <p className="price">{mad(villa.price_per_month)} / month</p>
      )}
      {villa.map_code && <p className="muted">Location code: {villa.map_code}</p>}

        <BookingForm villa={villa} />
    </>
  )
}