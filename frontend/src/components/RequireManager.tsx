import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/authContext'
import StatusMessage from './StatusMessage'

export default function RequireManager() {
  const { user, loading, canManageContent } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="page narrow-page max-width-container">
        <StatusMessage>Checking your account…</StatusMessage>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!canManageContent) {
    return (
      <div className="page narrow-page max-width-container">
        <p className="eyebrow">403</p>
        <h1>No permission</h1>
        <StatusMessage variant="error">
          Your account ({user.email}) can view the portfolio, but only editors and administrators can manage content.
        </StatusMessage>
        <Link className="button button-secondary" to="/">Go to the home page</Link>
      </div>
    )
  }

  return <Outlet />
}
