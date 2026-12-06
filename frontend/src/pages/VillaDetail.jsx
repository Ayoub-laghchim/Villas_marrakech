import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiGet } from '../api'
import { mad } from '../format'
import BookingForm from '../components/BookingForm'

export default function VillaDetail() {
  const { slug } = useParams()
  const [result, setResult] = useState({ slug: null, villa: null, error: null })

  useEffect(() => {
    let ignore = false
    apiGet(`/villas/${slug}`)
      .then((villa) => {
        if (!ignore) setResult({ slug, villa, error: null })
      })
      .catch((err) => {
        if (!ignore) setResult({ slug, villa: null, error: err.message })
      })
    return () => {
      ignore = true
    }
  }, [slug])

  const { villa, error } = result

  // The stored result belongs to another villa (or nothing has loaded yet)
  if (result.slug !== slug) return <p>Loading...</p>
  if (error) return <p style={{ color: 'red' }}>Error: {error}</p>

  return (
    <>
      <p><Link to="/villas">← All villas</Link></p>
      <h1>{villa.name}</h1>
      {villa.images?.length ? (
        <div className="villa-detail-gallery">
          {villa.images.map((image) => <img key={image.id} src={image.url} alt={villa.name} />)}
        </div>
      ) : (
        <div className="photo-placeholder big">Photos coming soon</div>
      )}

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
