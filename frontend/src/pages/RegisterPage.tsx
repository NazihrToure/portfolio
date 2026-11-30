import { Link, useNavigate } from 'react-router'
import type { Credentials } from '../api/types'
import { useAuth } from '../auth/authContext'
import CredentialsForm from '../components/CredentialsForm'
import StatusMessage from '../components/StatusMessage'

export default function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()

  async function handleRegister(credentials: Credentials) {
    await register(credentials)
    navigate('/', { replace: true })
  }

  return (
    <div className="page narrow-page max-width-container">
      <h1>Create an account</h1>
      {user ? (
        <StatusMessage variant="success">You are logged in as {user.email}.</StatusMessage>
      ) : (
        <>
          <p className="page-intro">
            New accounts can browse the portfolio as a guest. Content can only be managed by editors and administrators.
          </p>
          <CredentialsForm mode="register" onSubmit={handleRegister} />
          <p className="form-footer">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </>
      )}
    </div>
  )
}
