export type FieldErrors = Record<string, string[]>

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: FieldErrors
  readonly messages: string[]

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}, messages: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
    this.messages = messages
  }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

type RequestOptions = {
  method?: HttpMethod
  body?: unknown
  signal?: AbortSignal
}

const defaultMessages: Record<number, string> = {
  0: 'The server could not be reached. Check your connection and try again.',
  400: 'The request contains invalid input. Check the form and try again.',
  401: 'You need to log in to do this.',
  403: 'Your account does not have permission to do this.',
  404: 'The requested item could not be found.',
}

function toFieldName(key: string) {
  const name = key.replace(/^\$\./, '').split('.').pop() ?? key
  return name.charAt(0).toLowerCase() + name.slice(1)
}

async function readError(response: Response) {
  const fallback = defaultMessages[response.status] ?? 'Something went wrong on the server. Please try again later.'
  const fieldErrors: FieldErrors = {}
  const messages: string[] = []

  const body = await response.json().catch(() => null)
  if (body && typeof body === 'object') {
    if (Array.isArray(body.errors)) {
      messages.push(...body.errors.filter((error: unknown) => typeof error === 'string'))
    } else if (body.errors && typeof body.errors === 'object') {
      for (const [key, value] of Object.entries(body.errors)) {
        if (Array.isArray(value)) {
          fieldErrors[toFieldName(key)] = value.filter((error): error is string => typeof error === 'string')
        }
      }
    }
  }

  return new ApiError(response.status, fallback, fieldErrors, messages)
}

export function toApiError(error: unknown) {
  if (error instanceof ApiError) {
    return error
  }
  return new ApiError(0, defaultMessages[0])
}

async function getCsrfToken(signal?: AbortSignal) {
  const response = await fetch('/api/auth/csrf', { credentials: 'include', cache: 'no-store', signal })
  if (!response.ok) {
    throw await readError(response)
  }
  const data = await response.json()
  return String(data.token)
}

export async function apiRequest<T>(path: string, { method = 'GET', body, signal }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  let response: Response
  try {
    if (method !== 'GET') {
      headers['X-CSRF-TOKEN'] = await getCsrfToken(signal)
    }
    response = await fetch(`/api${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) {
      throw error
    }
    throw toApiError(error)
  }

  if (!response.ok) {
    throw await readError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}
