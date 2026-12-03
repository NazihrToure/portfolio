import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth/authContext'

type AccountMenuProps = {
  onNavigate: () => void
}

export default function AccountMenu({ onNavigate }: AccountMenuProps) {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const [failed, setFailed] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    setFailed(false)
    try {
      await logout()
      onNavigate()
      navigate('/')
    } catch {
      setFailed(true)
    } finally {
      setLoggingOut(false)
    }
  }

  if (loading) {
    return null
  }

  if (!user) {
    return (
      <>
        <li><NavLink to="/login" onClick={onNavigate}>Log in</NavLink></li>
        <li><NavLink to="/register" onClick={onNavigate}>Register</NavLink></li>
      </>
    )
  }

  return (
    <li className="account-item">
      <span className="account-label">
        <span className="visually-hidden">Logged in as </span>
        {user.email}
        <span className="role-badge">{user.roles.join(', ')}</span>
      </span>
      <button className="nav-button" type="button" onClick={handleLogout} disabled={loggingOut}>
        {loggingOut ? 'Logging out…' : 'Log out'}
      </button>
      {failed && <span className="field-error" role="alert">Logging out failed. Try again.</span>}
    </li>
  )
}
