import { useEffect, useMemo, useState } from 'react'
import { apiGet, apiPatch, getToken } from '../../api'
import './Users.css'

function errorMessage(error) {
  return Object.values(error.errors || {}).flat()[0] || error.message
}

function joinedLabel(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState(null)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const currentAdminId = Number(localStorage.getItem('admin_user_id')) || null

  useEffect(() => {
    let ignore = false
    apiGet('/admin/users')
      .then((items) => { if (!ignore) setUsers(items) })
      .catch((requestError) => { if (!ignore) setError(errorMessage(requestError)) })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [])

  const visibleUsers = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    if (!term) return users
    return users.filter((user) => `${user.name} ${user.email}`.toLocaleLowerCase().includes(term))
  }, [users, query])

  const adminCount = users.filter((user) => user.is_admin).length
  const clientCount = users.length - adminCount

  async function changeRole(user) {
    const makeAdmin = !user.is_admin
    const action = makeAdmin ? 'give administrator access to' : 'remove administrator access from'
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}?`)) return

    setPendingId(user.id)
    setError(null)
    setNotice(null)
    try {
      const updated = await apiPatch(`/admin/users/${user.id}/role`, { is_admin: makeAdmin })
      setUsers((current) => current.map((item) => item.id === updated.id ? { ...item, ...updated } : item))
      setNotice(makeAdmin ? `${user.name} now has administrator access.` : `${user.name} is now a client.`)
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setPendingId(null)
    }
  }

  return (
    <section className="admin-users">
      <header className="users-page-heading">
        <div><span className="eyebrow">People &amp; access</span><h1>User management</h1><p>Review guest accounts and control who can manage the villa dashboard.</p></div>
      </header>

      <div className="users-summary">
        <article><span>Total accounts</span><strong>{users.length}</strong><small>Registered on the website</small></article>
        <article><span>Administrators</span><strong>{adminCount}</strong><small>Can access the admin area</small></article>
        <article><span>Clients</span><strong>{clientCount}</strong><small>Can view their own reservations</small></article>
      </div>

      <div className="users-toolbar"><div><h2>Accounts</h2><p>Only name, email, role, and join date are shown here.</p></div><label className="users-search"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" aria-label="Search users by name or email" /></label></div>

      {error && <p className="users-message users-message-error" role="alert">{error}</p>}
      {notice && <p className="users-message users-message-success" role="status">{notice}</p>}
      {loading ? <p className="users-empty">Loading accounts…</p> : visibleUsers.length ? (
        <div className="users-table-wrap">
          <table className="users-table">
            <thead><tr><th>User</th><th>Joined</th><th>Access</th><th>Manage access</th></tr></thead>
            <tbody>{visibleUsers.map((user) => {
              const isCurrentAdmin = currentAdminId === user.id
              const disableDemotion = user.is_admin && (isCurrentAdmin || adminCount <= 1)
              return <tr key={user.id}>
                <td><div className="user-cell"><span className="user-avatar" aria-hidden="true">{user.name?.trim()?.charAt(0)?.toUpperCase() || '?'}</span><span><strong>{user.name}{isCurrentAdmin && <small className="you-label">You</small>}</strong><a href={`mailto:${user.email}`}>{user.email}</a></span></div></td>
                <td className="user-date">{joinedLabel(user.created_at)}</td>
                <td><span className={`user-role${user.is_admin ? ' user-role-admin' : ''}`}>{user.is_admin ? 'Administrator' : 'Client'}</span></td>
                <td>{user.is_admin ? (
                  <button type="button" className="user-role-button user-role-remove" disabled={pendingId === user.id || disableDemotion} onClick={() => changeRole(user)} title={disableDemotion ? (isCurrentAdmin ? 'You cannot remove your own admin access.' : 'At least one administrator must remain.') : 'Remove admin access'}>{pendingId === user.id ? 'Saving…' : 'Remove admin access'}</button>
                ) : (
                  <button type="button" className="user-role-button user-role-promote" disabled={pendingId === user.id} onClick={() => changeRole(user)}>{pendingId === user.id ? 'Saving…' : 'Make administrator'}</button>
                )}</td>
              </tr>
            })}</tbody>
          </table>
        </div>
      ) : (
        <div className="users-empty">{query ? 'No accounts match that search.' : 'No accounts to show yet.'}</div>
      )}

      <p className="users-security-note"><span aria-hidden="true">⌑</span> Your own administrator access and the last remaining administrator account are protected.</p>
    </section>
  )
}
