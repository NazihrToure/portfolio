import { useState, type FormEvent } from 'react'
import { ApiError, toApiError } from '../api/client'
import type { Credentials } from '../api/types'
import StatusMessage from './StatusMessage'

type CredentialsFormProps = {
  mode: 'login' | 'register'
  onSubmit: (credentials: Credentials) => Promise<void>
}

type CredentialErrors = Partial<Record<keyof Credentials, string>>

const passwordRules = 'At least 10 characters, including an uppercase letter, a lowercase letter, a number and a special character.'

function validate({ email, password }: Credentials, mode: CredentialsFormProps['mode']) {
  const errors: CredentialErrors = {}
  if (!email.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'Enter a valid email address, such as name@example.com.'
  }

  if (!password) {
    errors.password = 'Enter your password.'
  } else if (mode === 'register' && (password.length < 10 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^a-zA-Z\d]/.test(password))) {
    errors.password = passwordRules
  } else if (password.length > 128) {
    errors.password = 'Use no more than 128 characters.'
  }
  return errors
}

function describeError(error: ApiError, mode: CredentialsFormProps['mode']) {
  if (mode === 'login' && error.status === 401) {
    return 'The email address or password is incorrect, or the account is temporarily locked after too many attempts.'
  }
  if (error.status === 400 && error.messages.length > 0) {
    return mode === 'register' ? 'The account could not be created.' : 'The request was not accepted.'
  }
  return error.message
}

export default function CredentialsForm({ mode, onSubmit }: CredentialsFormProps) {
  const [values, setValues] = useState<Credentials>({ email: '', password: '' })
  const [errors, setErrors] = useState<CredentialErrors>({})
  const [serverError, setServerError] = useState<ApiError | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) {
      return
    }

    const nextErrors = validate(values, mode)
    setErrors(nextErrors)
    setServerError(null)
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      document.getElementById(`${mode}-${firstInvalid}`)?.focus()
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({ email: values.email.trim(), password: values.password })
    } catch (error) {
      const apiError = toApiError(error)
      setServerError(apiError)
      setErrors({
        email: apiError.fieldErrors.email?.join(' '),
        password: apiError.fieldErrors.password?.join(' '),
      })
      setSubmitting(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <StatusMessage variant="error">
          <p>{describeError(serverError, mode)}</p>
          {serverError.messages.length > 0 && (
            <ul>
              {serverError.messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
        </StatusMessage>
      )}
      <div className="form-field">
        <label htmlFor={`${mode}-email`}>Email</label>
        <input
          id={`${mode}-email`}
          type="email"
          autoComplete={mode === 'login' ? 'username' : 'email'}
          required
          maxLength={254}
          value={values.email}
          onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={`${mode}-email-error`}
        />
        <p className="field-error" id={`${mode}-email-error`}>{errors.email}</p>
      </div>
      <div className="form-field">
        <label htmlFor={`${mode}-password`}>Password</label>
        {mode === 'register' && <p className="form-hint" id="register-password-hint">{passwordRules}</p>}
        <input
          id={`${mode}-password`}
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
          maxLength={128}
          value={values.password}
          onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={mode === 'register' ? 'register-password-hint register-password-error' : `${mode}-password-error`}
        />
        <p className="field-error" id={`${mode}-password-error`}>{errors.password}</p>
      </div>
      <div className="form-actions">
        <button className="button" type="submit" disabled={submitting}>
          {submitting
            ? (mode === 'login' ? 'Logging in…' : 'Creating account…')
            : (mode === 'login' ? 'Log in' : 'Create account')}
        </button>
      </div>
    </form>
  )
}
