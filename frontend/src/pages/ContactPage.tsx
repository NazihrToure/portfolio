import { useState, type ChangeEvent, type FormEvent } from 'react'
import StatusMessage from '../components/StatusMessage'

type ContactValues = {
  name: string
  email: string
  message: string
}

type ContactErrors = Partial<Record<keyof ContactValues, string>>

const emptyValues: ContactValues = { name: '', email: '', message: '' }
const maxLengths: Record<keyof ContactValues, number> = { name: 100, email: 254, message: 5000 }

function validateField(name: keyof ContactValues, rawValue: string) {
  const value = rawValue.trim()

  if (name === 'name') {
    if (!value) return 'Enter your name.'
    if (!/^[\p{L}\p{M}' -]+$/u.test(value)) return 'Enter a valid name.'
  }
  if (name === 'email') {
    if (!value) return 'Enter your email address.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address, such as name@example.com.'
  }
  if (name === 'message' && value.length < 20) {
    return 'Write a message of at least 20 characters, excluding spaces at the beginning and end.'
  }
  if (value.length > maxLengths[name]) {
    return `Use no more than ${maxLengths[name]} characters.`
  }
  return ''
}

function validateForm(values: ContactValues) {
  const errors: ContactErrors = {}
  for (const name of Object.keys(values) as (keyof ContactValues)[]) {
    const message = validateField(name, values[name])
    if (message) {
      errors[name] = message
    }
  }
  return errors
}

export default function ContactPage() {
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle')

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const name = event.target.name as keyof ContactValues
    const value = event.target.value
    setValues((current) => ({ ...current, [name]: value }))
    setStatus('idle')
    if (errors[name] !== undefined) {
      setErrors((current) => ({ ...current, [name]: validateField(name, value) || undefined }))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateForm(values)
    setErrors(nextErrors)

    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      setStatus('error')
      document.getElementById(`contact-${firstInvalid}`)?.focus()
      return
    }

    setStatus('success')
  }

  return (
    <div className="page narrow-page max-width-container">
      <h1>Contact</h1>
      <p className="page-intro">Have a project in mind or something to share? I'd love to hear from you.</p>
      <p className="page-notice">This form checks your message but does not send it yet. You can reach me on LinkedIn via the link in the footer.</p>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <p className="form-hint">All fields are required.</p>
        <div className="form-field">
          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            required
            maxLength={maxLengths.name}
            value={values.name}
            onChange={handleChange}
            aria-invalid={Boolean(errors.name)}
            aria-describedby="name-error"
          />
          <p className="field-error" id="name-error">{errors.name}</p>
        </div>
        <div className="form-field">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={maxLengths.email}
            value={values.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby="email-error"
          />
          <p className="field-error" id="email-error">{errors.email}</p>
        </div>
        <div className="form-field">
          <label htmlFor="contact-message">Message</label>
          <p className="form-hint" id="message-hint">At least 20 characters.</p>
          <textarea
            id="contact-message"
            name="message"
            rows={7}
            required
            minLength={20}
            maxLength={maxLengths.message}
            value={values.message}
            onChange={handleChange}
            aria-invalid={Boolean(errors.message)}
            aria-describedby="message-hint message-error"
          />
          <p className="field-error" id="message-error">{errors.message}</p>
        </div>
        <div className="form-actions">
          <button className="button" type="submit">Check message</button>
        </div>
        {status === 'error' && (
          <StatusMessage variant="error">Please correct the highlighted fields before continuing.</StatusMessage>
        )}
        {status === 'success' && (
          <StatusMessage variant="success">
            Your message passes all checks. It has not been sent: sending is not available yet.
          </StatusMessage>
        )}
      </form>
    </div>
  )
}
