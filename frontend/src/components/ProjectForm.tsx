import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError, toApiError } from '../api/client'
import type { Project, ProjectInput } from '../api/types'
import { useAuth } from '../auth/authContext'
import { describeMutationError } from '../utils/errors'
import { isWebsiteUrl, toDateInputValue } from '../utils/format'
import { TextAreaField, TextField } from './FormField'
import StatusMessage from './StatusMessage'

type ProjectFormValues = {
  title: string
  category: string
  description: string
  technologies: string
  gitHubUrl: string
  liveUrl: string
  date: string
}

type ProjectFormErrors = Partial<Record<keyof ProjectFormValues, string>>

type ProjectFormProps = {
  project?: Project
  submitLabel: string
  cancelTo: string
  onSubmit: (input: ProjectInput) => Promise<void>
}

function toFormValues(project?: Project): ProjectFormValues {
  return {
    title: project?.title ?? '',
    category: project?.category ?? '',
    description: project?.description ?? '',
    technologies: project?.technologies.join(', ') ?? '',
    gitHubUrl: project?.gitHubUrl ?? '',
    liveUrl: project?.liveUrl ?? '',
    date: toDateInputValue(project?.date),
  }
}

function toInput(values: ProjectFormValues): ProjectInput {
  const technologies = values.technologies.split(',').map((name) => name.trim()).filter(Boolean)
  return {
    title: values.title.trim(),
    category: values.category.trim(),
    description: values.description.trim(),
    technologies: Array.from(new Set(technologies)),
    gitHubUrl: values.gitHubUrl.trim() || null,
    liveUrl: values.liveUrl.trim() || null,
    date: `${values.date}T00:00:00`,
  }
}

function validate(values: ProjectFormValues) {
  const errors: ProjectFormErrors = {}
  if (!values.title.trim()) errors.title = 'Enter a title.'
  if (!values.category.trim()) errors.category = 'Enter a category.'
  if (!values.description.trim()) errors.description = 'Enter a description.'
  if (!values.date) errors.date = 'Choose a date.'
  if (values.gitHubUrl.trim() && !isWebsiteUrl(values.gitHubUrl.trim())) {
    errors.gitHubUrl = 'Enter a full URL starting with https://.'
  }
  if (values.liveUrl.trim() && !isWebsiteUrl(values.liveUrl.trim())) {
    errors.liveUrl = 'Enter a full URL starting with https://.'
  }
  return errors
}

function fromServerErrors(error: ApiError): ProjectFormErrors {
  const errors: ProjectFormErrors = {}
  for (const [field, messages] of Object.entries(error.fieldErrors)) {
    if (field in toFormValues()) {
      errors[field as keyof ProjectFormValues] = messages.join(' ')
    }
  }
  return errors
}

export default function ProjectForm({ project, submitLabel, cancelTo, onSubmit }: ProjectFormProps) {
  const { refresh } = useAuth()
  const [values, setValues] = useState(() => toFormValues(project))
  const [errors, setErrors] = useState<ProjectFormErrors>({})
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
      document.getElementById(`project-${firstInvalid}`)?.focus()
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

  const fieldProps = (name: keyof ProjectFormValues) => ({
    id: `project-${name}`,
    name,
    value: values[name],
    error: errors[name],
    onChange: handleChange,
  })

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <StatusMessage variant="error">
          <p>{describeMutationError(serverError, 'project')}</p>
          {serverError.status === 401 && <p><Link to="/login">Log in again</Link></p>}
        </StatusMessage>
      )}
      <p className="form-hint">Fields marked with * are required.</p>
      <TextField {...fieldProps('title')} label="Title" required maxLength={200} />
      <TextField {...fieldProps('category')} label="Category" required maxLength={100} hint="For example: Company website or Web application." />
      <TextAreaField {...fieldProps('description')} label="Description" required rows={6} hint="Separate paragraphs with an empty line." />
      <TextField {...fieldProps('technologies')} label="Technologies" hint="Separate technologies with commas, for example: React, TypeScript, CSS." />
      <TextField {...fieldProps('liveUrl')} label="Live URL" type="url" inputMode="url" placeholder="https://" />
      <TextField {...fieldProps('gitHubUrl')} label="GitHub URL" type="url" inputMode="url" placeholder="https://github.com/" />
      <TextField {...fieldProps('date')} label="Date" type="date" required />
      <div className="form-actions">
        <button className="button" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
        <Link className="button button-secondary" to={cancelTo}>Cancel</Link>
      </div>
    </form>
  )
}
