const API_URL = import.meta.env.VITE_API_URL

export const getToken = () => localStorage.getItem('admin_token')
export const setToken = (t) => localStorage.setItem('admin_token', t)
export const clearToken = () => localStorage.removeItem('admin_token')

async function request(method, path, body) {
  const headers = { Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let payload
  if (body instanceof FormData) {
    payload = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const res = await fetch(`${API_URL}${path}`, { method, headers, body: payload })
  if (res.status === 204) return null

  const data = await res.json().catch(() => ({}))

  if ((res.status === 401 || res.status === 403) && token) {
    clearToken()
    window.location.assign('/admin/login')
  }
  if (!res.ok) {
    const err = new Error(data.message || `HTTP ${res.status}`)
    err.errors = data.errors || {}
    throw err
  }
  return data
}

export const apiGet = (path) => request('GET', path)
export const apiPost = (path, body) => request('POST', path, body)
export const apiPut = (path, body) => request('PUT', path, body)
export const apiPatch = (path, body) => request('PATCH', path, body)
export const apiDelete = (path) => request('DELETE', path)