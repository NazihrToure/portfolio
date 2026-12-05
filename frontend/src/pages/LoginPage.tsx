import { Link, useLocation, useNavigate } from 'react-router'
import type { Credentials } from '../api/types'
import { useAuth } from '../auth/authContext'
import CredentialsForm from '../components/CredentialsForm'
import StatusMessage from '../components/StatusMessage'

type LoginLocationState = {
  from?: string
}

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as LoginLocationState | null)?.from

  async function handleLogin(credentials: Credentials) {
    await login(credentials)
    navigate(from ?? '/', { replace: true })
  }

  return (
    <div className="page narrow-page max-width-container">
      <h1>Log in</h1>
      {from && !user && <StatusMessage>Log in to continue to the page you requested..</StatusMessage>}
      {user ? (
        <StatusMessage variant="success">You are logged in as {user.email}.</StatusMessage>
      ) : (
        <>
          <CredentialsForm mode="login" onSubmit={handleLogin} />
          <p className="form-footer">
            No account yet? <Link to="/register" state={location.state}>Create an account</Link>
          </p>
        </>
      )}
    </div>
  )
}
