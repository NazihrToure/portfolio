import { ApiError, apiRequest } from './client'
import type { Credentials, CurrentUser } from './types'

export async function getCurrentUser(signal?: AbortSignal) {
  try {
    return await apiRequest<CurrentUser>('/auth/me', { signal })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null
    }
    throw error
  }
}

export function register(credentials: Credentials) {
  return apiRequest<CurrentUser>('/auth/register', { method: 'POST', body: credentials })
}

export function login(credentials: Credentials) {
  return apiRequest<CurrentUser>('/auth/login', { method: 'POST', body: credentials })
}

export function logout() {
  return apiRequest<void>('/auth/logout', { method: 'POST' })
}
