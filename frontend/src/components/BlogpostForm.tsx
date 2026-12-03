import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError, toApiError } from '../api/client'
import type { Blogpost, BlogpostInput } from '../api/types'
import { useAuth } from '../auth/authContext'
import { describeMutationError } from '../utils/errors'
import { toDateInputValue } from '../utils/format'
import { TextAreaField, TextField } from './FormField'
import StatusMessage from './StatusMessage'

type BlogpostFormValues = {
  title: string
  category: string
  summary: string
  content: string
  publicationDate: string
}

type BlogpostFormErrors = Partial<Record<keyof BlogpostFormValues, string>>

type BlogpostFormProps = {
  blogpost?: Blogpost
  submitLabel: string
  cancelTo: string
  onSubmit: (input: BlogpostInput) => Promise<void>
}

function toFormValues(blogpost?: Blogpost): BlogpostFormValues {
  return {
    title: blogpost?.title ?? '',
    category: blogpost?.category ?? '',
    summary: blogpost?.summary ?? '',
    content: blogpost?.content ?? '',
    publicationDate: toDateInputValue(blogpost?.publicationDate),
  }
}

function toInput(values: BlogpostFormValues): BlogpostInput {
  return {
    title: values.title.trim(),
    category: values.category.trim(),
    summary: values.summary.trim(),
    content: values.content.trim(),
    publicationDate: `${values.publicationDate}T00:00:00`,
  }
}

function validate(values: BlogpostFormValues) {
  const errors: BlogpostFormErrors = {}
  if (!values.title.trim()) errors.title = 'Enter a title.'
  if (!values.category.trim()) errors.category = 'Enter a category.'
  if (!values.summary.trim()) errors.summary = 'Enter a short summary.'
  if (!values.content.trim()) errors.content = 'Write the content of the blogpost.'
  if (!values.publicationDate) errors.publicationDate = 'Choose a publication date.'
  return errors
}

function fromServerErrors(error: ApiError): BlogpostFormErrors {
  const errors: BlogpostFormErrors = {}
  for (const [field, messages] of Object.entries(error.fieldErrors)) {
    if (field in toFormValues()) {
      errors[field as keyof BlogpostFormValues] = messages.join(' ')
    }
  }
  return errors
}

export default function BlogpostForm({ blogpost, submitLabel, cancelTo, onSubmit }: BlogpostFormProps) {
  const { refresh } = useAuth()
  const [values, setValues] = useState(() => toFormValues(blogpost))
  const [errors, setErrors] = useState<BlogpostFormErrors>({})
  const [serverError, setServerError] = useState<ApiError | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) {
      return
    }

    const nextErrors = validate(values)
    setErrors(nextErrors)
    setServerError(null)
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      document.getElementById(`blogpost-${firstInvalid}`)?.focus()
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(toInput(values))
    } catch (caught) {
      const apiError = toApiError(caught)
      if (apiError.status === 401) {
        void refresh()
      }
      setServerError(apiError)
      setErrors(fromServerErrors(apiError))
      setSubmitting(false)
    }
  }

  const fieldProps = (name: keyof BlogpostFormValues) => ({
    id: `blogpost-${name}`,
    name,
    value: values[name],
    error: errors[name],
    onChange: handleChange,
  })

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <StatusMessage variant="error">
          <p>{describeMutationError(serverError, 'blogpost')}</p>
          {serverError.status === 401 && <p><Link to="/login">Log in again</Link></p>}
        </StatusMessage>
      )}
      <p className="form-hint">Fields marked with * are required.</p>
      <TextField {...fieldProps('title')} label="Title" required maxLength={200} />
      <TextField {...fieldProps('category')} label="Category" required maxLength={100} hint="For example: Design or Learning." />
      <TextAreaField {...fieldProps('summary')} label="Summary" required rows={3} hint="One or two sentences shown in the overview." />
      <TextAreaField {...fieldProps('content')} label="Content" required rows={12} hint="Separate paragraphs with an empty line." />
      <TextField {...fieldProps('publicationDate')} label="Publication date" type="date" required />
      <div className="form-actions">
        <button className="button" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
        <Link className="button button-secondary" to={cancelTo}>Cancel</Link>
      </div>
    </form>
  )
}
