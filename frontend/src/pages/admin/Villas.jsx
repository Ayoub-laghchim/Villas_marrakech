import { useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '../../api'
import './Villas.css'

const blankVilla = () => ({
  name: '', description: '', area: '', map_code: '', bedrooms: 2, bathrooms: 1,
  max_guests: 2, price_per_night: 0, price_per_month: '', amenities: '', is_active: true,
})

function toForm(villa) {
  return { ...villa, amenities: (villa.amenities || []).join(', '), price_per_month: villa.price_per_month ?? '' }
}

function payloadFrom(form) {
  return {
    ...form,
    bedrooms: Number(form.bedrooms), bathrooms: Number(form.bathrooms),
    max_guests: Number(form.max_guests), price_per_night: Number(form.price_per_night),
    price_per_month: form.price_per_month === '' ? null : Number(form.price_per_month),
    amenities: form.amenities.split(',').map((item) => item.trim()).filter(Boolean),
  }
}

function messageFor(error) {
  return Object.values(error.errors || {}).flat()[0] || error.message
}

export default function Villas() {
  const [villas, setVillas] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(blankVilla)
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)
  const [error, setError] = useState(null)

  const selected = villas.find((villa) => villa.id === selectedId) || null

  async function refresh(preferredId = selectedId) {
    const list = await apiGet('/admin/villas')
    setVillas(list)
    const activeId = list.some((villa) => villa.id === preferredId) ? preferredId : list[0]?.id
    setSelectedId(activeId ?? null)
    const active = list.find((villa) => villa.id === activeId)
    setForm(active ? toForm(active) : blankVilla())
  }

  useEffect(() => {
    let ignore = false
    apiGet('/admin/villas')
      .then((list) => {
        if (ignore) return
        setVillas(list)
        setSelectedId(list[0]?.id ?? null)
        setForm(list[0] ? toForm(list[0]) : blankVilla())
      })
      .catch((err) => { if (!ignore) setError(messageFor(err)) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [])

  function selectVilla(villa) {
    setSelectedId(villa.id)
    setForm(toForm(villa))
    setNotice(null)
    setError(null)
  }

  function startNewVilla() {
    setSelectedId(null)
    setForm(blankVilla())
    setFiles([])
    setNotice(null)
    setError(null)
  }

  function updateField(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  async function saveVilla(event) {
    event.preventDefault()
    setSaving(true)
    setNotice(null)
    setError(null)
    try {
      const saved = selectedId
        ? await apiPut(`/admin/villas/${selectedId}`, payloadFrom(form))
        : await apiPost('/admin/villas', payloadFrom(form))
      await refresh(saved.id)
      setNotice('Villa details saved.')
    } catch (err) {
      setError(messageFor(err))
    } finally {
      setSaving(false)
    }
  }

  async function uploadPhotos(event) {
    event.preventDefault()
    if (!files.length || !selectedId) return
    const body = new FormData()
    files.forEach((file) => body.append('images[]', file))
    setSaving(true)
    setNotice(null)
    setError(null)
    try {
      await apiPost(`/admin/villas/${selectedId}/images`, body)
      setFiles([])
      await refresh(selectedId)
      setNotice('Photos uploaded.')
    } catch (err) {
      setError(messageFor(err))
    } finally {
      setSaving(false)
    }
  }

  async function removePhoto(image) {
    if (!window.confirm('Remove this photo from the villa?')) return
    setSaving(true)
    setError(null)
    try {
      await apiDelete(`/admin/villas/${selectedId}/images/${image.id}`)
      await refresh(selectedId)
      setNotice('Photo removed.')
    } catch (err) {
      setError(messageFor(err))
    } finally {
      setSaving(false)
    }
  }

  async function makeCover(image) {
    setSaving(true)
    setError(null)
    try {
      await apiPatch(`/admin/villas/${selectedId}/images/${image.id}/cover`, {})
      await refresh(selectedId)
      setNotice('Cover photo updated.')
    } catch (err) {
      setError(messageFor(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-villas">
      <header className="admin-page-heading">
        <div><span className="eyebrow">Property collection</span><h1>Manage villas</h1><p>Edit the details and photo gallery guests see on the website.</p></div>
        <button type="button" className="admin-button admin-button-dark" onClick={startNewVilla}>＋ Add villa</button>
      </header>

      {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
      {notice && <p className="admin-alert admin-alert-success" role="status">{notice}</p>}
      {loading ? <p className="admin-muted">Loading villas…</p> : (
        <div className="villa-manager-layout">
          <aside className="villa-list-panel">
            <div className="villa-panel-title"><span>Collection</span><span>{villas.length.toString().padStart(2, '0')}</span></div>
            {villas.map((villa) => (
              <button type="button" key={villa.id} className={`villa-list-item${selectedId === villa.id ? ' selected' : ''}`} onClick={() => selectVilla(villa)}>
                <span className="villa-list-thumb">{villa.images?.[0] && <img src={villa.images.find((image) => image.is_cover)?.url || villa.images[0].url} alt="" />}</span>
                <span className="villa-list-name"><strong>{villa.name}</strong><small>{villa.area || 'Location not set'}</small></span>
                <span className={`villa-status${villa.is_active ? ' is-active' : ''}`}>{villa.is_active ? 'Live' : 'Hidden'}</span>
              </button>
            ))}
            {villas.length === 0 && <p className="admin-muted villa-empty-note">Your villa collection is empty. Add your first villa here.</p>}
          </aside>

          <div className="villa-editor-panel">
            <form className="villa-form" onSubmit={saveVilla}>
              <div className="villa-form-heading"><div><span className="eyebrow">{selected ? `Villa ${String(selected.id).padStart(2, '0')}` : 'New property'}</span><h2>{selected?.name || 'Create a villa'}</h2></div><label className="admin-toggle"><input type="checkbox" name="is_active" checked={Boolean(form.is_active)} onChange={updateField} /><span>{form.is_active ? 'Visible on website' : 'Hidden from website'}</span></label></div>

              <div className="admin-form-grid">
                <label className="admin-field admin-field-wide"><span>Villa name</span><input name="name" value={form.name} onChange={updateField} required maxLength="255" placeholder="e.g. Villa Atlas" /></label>
                <label className="admin-field"><span>Area / neighbourhood</span><input name="area" value={form.area || ''} onChange={updateField} placeholder="Marrakech" /></label>
                <label className="admin-field"><span>Map code</span><input name="map_code" value={form.map_code || ''} onChange={updateField} placeholder="Optional" /></label>
                <label className="admin-field admin-field-wide"><span>Description</span><textarea name="description" value={form.description} onChange={updateField} required rows="4" placeholder="Describe the villa and what makes it special" /></label>
                <label className="admin-field"><span>Bedrooms</span><input type="number" name="bedrooms" min="0" value={form.bedrooms} onChange={updateField} required /></label>
                <label className="admin-field"><span>Bathrooms</span><input type="number" name="bathrooms" min="0" value={form.bathrooms} onChange={updateField} required /></label>
                <label className="admin-field"><span>Maximum guests</span><input type="number" name="max_guests" min="1" value={form.max_guests} onChange={updateField} required /></label>
                <label className="admin-field"><span>Price per night (MAD)</span><input type="number" name="price_per_night" min="0" value={form.price_per_night} onChange={updateField} required /></label>
                <label className="admin-field"><span>Price per month (MAD)</span><input type="number" name="price_per_month" min="0" value={form.price_per_month} onChange={updateField} placeholder="Optional" /></label>
                <label className="admin-field admin-field-wide"><span>Amenities <small>Separate each item with a comma</small></span><input name="amenities" value={form.amenities} onChange={updateField} placeholder="Pool, Wi-Fi, Air conditioning" /></label>
              </div>
              <div className="villa-form-footer"><span className="admin-muted">Changes appear on the public villa pages after saving.</span><button className="admin-button admin-button-dark" disabled={saving}>{saving ? 'Saving…' : 'Save villa details'}</button></div>
            </form>

            {selected && <section className="villa-gallery-section">
              <div className="villa-gallery-heading"><div><span className="eyebrow">The gallery</span><h2>Villa photos</h2></div><span className="gallery-count">{selected.images?.length || 0} photos</span></div>
              <form className="photo-upload-row" onSubmit={uploadPhotos}>
                <label className="photo-picker">Choose photos<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} /></label>
                <span className="upload-file-count">{files.length ? `${files.length} selected` : 'JPG, PNG, WebP or AVIF · up to 10 MB each'}</span>
                <button className="admin-button admin-button-outline" disabled={!files.length || saving}>Upload photos</button>
              </form>
              <div className="villa-photo-grid">
                {(selected.images || []).map((image) => <article className="villa-photo-card" key={image.id}>
                  <img src={image.url} alt={`${selected.name} gallery`} />
                  <div className="villa-photo-actions">{image.is_cover ? <span className="cover-label">Cover photo</span> : <button type="button" className="photo-action" onClick={() => makeCover(image)} disabled={saving}>Set as cover</button>}<button type="button" className="photo-action photo-remove" onClick={() => removePhoto(image)} disabled={saving}>Remove</button></div>
                </article>)}
                {!selected.images?.length && <div className="gallery-empty">No photos added yet. Upload a few to bring this villa to life.</div>}
              </div>
            </section>}
          </div>
        </div>
      )}
    </section>
  )
}
