import { createContext, useContext } from 'react'
import type { Credentials, CurrentUser, Role } from '../api/types'

export type AuthContextValue = {
  user: CurrentUser | null
  loading: boolean
  canManageContent: boolean
  login: (credentials: Credentials) => Promise<void>
  register: (credentials: Credentials) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

export const managerRoles: Role[] = ['Editor', 'Admin']

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }
  return context
}
