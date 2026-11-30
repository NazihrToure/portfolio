import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import { ApiError } from '../api/client'
import type { Credentials, CurrentUser } from '../api/types'
import { AuthContext, managerRoles, type AuthContextValue } from './authContext'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      setUser(await authApi.getCurrentUser())
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    authApi.getCurrentUser(controller.signal)
      .then((currentUser) => setUser(currentUser))
      .catch(() => {
        if (!controller.signal.aborted) {
          setUser(null)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  const login = useCallback(async (credentials: Credentials) => {
    setUser(await authApi.login(credentials))
  }, [])

  const register = useCallback(async (credentials: Credentials) => {
    await authApi.register(credentials)
    setUser(await authApi.login(credentials))
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) {
        throw error
      }
    }
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    canManageContent: Boolean(user?.roles.some((role) => managerRoles.includes(role))),
    login,
    register,
    logout,
    refresh,
  }), [user, loading, login, register, logout, refresh])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
