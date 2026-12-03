import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

type FieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
}

function describedBy({ id, error, hint }: FieldProps) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined
}

function FieldMessages({ id, error, hint }: FieldProps) {
  return (
    <>
      {hint && <p className="form-hint" id={`${id}-hint`}>{hint}</p>}
      <p className="field-error" id={`${id}-error`}>{error}</p>
    </>
  )
}

export function TextField({ id, label, error, hint, ...inputProps }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}{inputProps.required && <span aria-hidden="true"> *</span>}</label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy({ id, label, error, hint })} {...inputProps} />
      <FieldMessages id={id} label={label} error={error} hint={hint} />
    </div>
  )
}

export function TextAreaField({ id, label, error, hint, ...textareaProps }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}{textareaProps.required && <span aria-hidden="true"> *</span>}</label>
      <textarea id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy({ id, label, error, hint })} {...textareaProps} />
      <FieldMessages id={id} label={label} error={error} hint={hint} />
    </div>
  )
}
