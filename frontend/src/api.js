const API_URL = import.meta.env.VITE_API_URL

export const getToken = () => localStorage.getItem('admin_token')
export const setToken = (token, user) => {
  localStorage.setItem('admin_token', token)
  if (user?.id) localStorage.setItem('admin_user_id', user.id)
}
export const clearToken = () => {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_user_id')
}
export const getClientToken = () => localStorage.getItem('client_token')
export const getClientUser = () => {
  try { return JSON.parse(localStorage.getItem('client_user') || 'null') } catch { return null }
}
export const setClientAuth = ({ token, user }) => {
  localStorage.setItem('client_token', token)
  localStorage.setItem('client_user', JSON.stringify(user))
}
export const clearClientAuth = () => {
  localStorage.removeItem('client_token')
  localStorage.removeItem('client_user')
}

async function request(method, path, body, audience = 'admin') {
  const headers = { Accept: 'application/json' }
  const token = audience === 'client' ? getClientToken() : getToken()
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
    if (audience === 'client') {
      clearClientAuth()
      window.location.assign('/account/login')
    } else {
      clearToken()
      window.location.assign('/admin/login')
    }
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
export const apiClientGet = (path) => request('GET', path, undefined, 'client')
export const apiClientPost = (path, body) => request('POST', path, body, 'client')
