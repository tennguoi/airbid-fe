import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../api/auth'
import type { RegisterInput } from '../api/auth'
import { refreshSession, setAccessToken } from '../api/client'
import type { User } from '../api/types'

export type AuthStatus = 'loading' | 'authenticated' | 'guest'

interface AuthContextValue {
  user: User | null
  status: AuthStatus
  login(email: string, password: string): Promise<User>
  register(input: RegisterInput): Promise<User>
  logout(): Promise<void>
  logoutAll(): Promise<void>
  /** Đổi refresh cookie lấy access token + user — dùng cho OAuth2 callback */
  bootstrapSession(): Promise<boolean>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  const applyUser = useCallback((next: User | null) => {
    setUser(next)
    setStatus(next ? 'authenticated' : 'guest')
  }, [])

  const clearLocal = useCallback(() => {
    setAccessToken(null)
    applyUser(null)
  }, [applyUser])

  const bootstrapSession = useCallback(async (): Promise<boolean> => {
    const ok = await refreshSession()
    if (!ok) {
      applyUser(null)
      return false
    }
    try {
      const me = await authApi.me()
      applyUser(me)
      return true
    } catch {
      clearLocal()
      return false
    }
  }, [applyUser, clearLocal])

  // Khi mở app: thử phục hồi phiên từ refresh cookie (rotate token)
  useEffect(() => {
    void bootstrapSession()
  }, [bootstrapSession])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login({ email, password })
      setAccessToken(res.accessToken)
      applyUser(res.user)
      return res.user
    },
    [applyUser],
  )

  const register = useCallback(async (input: RegisterInput) => {
    return authApi.register(input)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      clearLocal()
    }
  }, [clearLocal])

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll()
    } finally {
      clearLocal()
    }
  }, [clearLocal])

  const value = useMemo(
    () => ({ user, status, login, register, logout, logoutAll, bootstrapSession }),
    [user, status, login, register, logout, logoutAll, bootstrapSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth phải được dùng bên trong <AuthProvider>')
  }
  return ctx
}
