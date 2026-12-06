import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiGet } from '../api'
import { mad } from '../format'
import './VillaList.css'

function orderedPhotos(villa) {
  const photos = villa.images || []
  const cover = photos.find((image) => image.is_cover)
  return cover ? [cover, ...photos.filter((image) => image.id !== cover.id)] : photos
}

export default function VillaList() {
  const [villas, setVillas] = useState([])
  const [photoIndexes, setPhotoIndexes] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiGet('/villas')
      .then(setVillas)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="villa-list-state">Finding your next stay…</p>
  if (error) return <p className="villa-list-state villa-list-error">We couldn’t load the villas: {error}</p>

  return (
    <section className="villa-listing-page">
      <header className="villa-listing-heading">
        <span className="eyebrow">The collection</span>
        <div className="villa-listing-title-row">
          <div><h1>Find your place<br /><em>in Marrakech.</em></h1><p>A handful of private stays, each with its own feel. Take a look around and see which one feels like yours.</p></div>
          <span className="villa-listing-count">{String(villas.length).padStart(2, '0')} <small>stays</small></span>
        </div>
      </header>

      {villas.length ? (
        <div className="villa-card-grid">
          {villas.map((villa) => {
            const photos = orderedPhotos(villa)
            const photoIndex = photoIndexes[villa.id] || 0
            const currentPhoto = photos[photoIndex]

            return (
              <article className="villa-showcase-card" key={villa.id}>
                <div className="villa-showcase-media">
                  <Link to={`/villas/${villa.slug}`} className="villa-showcase-image-link" aria-label={`View ${villa.name}`}>
                    {currentPhoto ? <img className="villa-showcase-image" src={currentPhoto.url} alt={`${villa.name} — photo ${photoIndex + 1}`} /> : <div className="villa-showcase-placeholder"><span>Photo gallery coming soon</span></div>}
                  </Link>
                  {villa.area && <span className="villa-area-badge">{villa.area}</span>}
                  {photos.length > 1 && <>
                    <button
                      type="button"
                      className="villa-photo-control villa-prev-photo"
                      aria-label={`Show previous photo of ${villa.name}`}
                      title="Show previous photo"
                      onClick={() => setPhotoIndexes((current) => ({ ...current, [villa.id]: ((current[villa.id] || 0) - 1 + photos.length) % photos.length }))}
                    >
                      <span aria-hidden="true">‹</span>
                    </button>
                    <button
                      type="button"
                      className="villa-photo-control villa-next-photo"
                      aria-label={`Show next photo of ${villa.name}`}
                      title="Show next photo"
                      onClick={() => setPhotoIndexes((current) => ({ ...current, [villa.id]: ((current[villa.id] || 0) + 1) % photos.length }))}
                    >
                      <span aria-hidden="true">›</span>
                    </button>
                    <span className="villa-photo-counter">{String(photoIndex + 1).padStart(2, '0')} <i>/</i> {String(photos.length).padStart(2, '0')}</span>
                  </>}
                  <span className="villa-card-open" aria-hidden="true">View villa <span>↗</span></span>
                </div>
                <Link to={`/villas/${villa.slug}`} className="villa-showcase-info">
                  <div className="villa-showcase-title-row"><h2>{villa.name}</h2><span className="villa-card-arrow" aria-hidden="true">↗</span></div>
                  <div className="villa-showcase-meta"><span>{villa.bedrooms} bedrooms</span><span className="meta-dot" /><span>Up to {villa.max_guests} guests</span></div>
                  <div className="villa-showcase-price"><strong>{mad(villa.price_per_night)}</strong><span>/ night</span></div>
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="villa-list-empty"><span className="eyebrow">A little quiet for now</span><h2>Our collection is being prepared.</h2><p>Check back soon to explore the Marrakech villas.</p></div>
      )}
    </section>
  )
}
