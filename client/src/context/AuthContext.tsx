import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiError } from '../lib/api'
import { authApi } from '../lib/endpoints'
import type { RegisterInput, User } from '../lib/types'

interface AuthValue {
  user: User | null
  /** true لحد ما نعرف إذا في جلسة أو لا */
  loading: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<User>
  /** بيرجع user إذا السيرفر سجّل الدخول مباشرة، أو null إذا لازم تأكيد الإيميل */
  register: (input: RegisterInput) => Promise<User | null>
  logout: () => Promise<void>
  refresh: () => Promise<User | null>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const me = await authApi.me()
      setUser(me)
      return me
    } catch (err) {
      // 401 يعني ما في جلسة — حالة طبيعية
      if (!(err instanceof ApiError) || err.status !== 401) console.warn('auth/me failed', err)
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = useCallback(async (email: string, password: string) => {
    const u = await authApi.login(email, password)
    setUser(u)
    return u
  }, [])

  const register = useCallback(
    async (input: RegisterInput) => {
      const created = await authApi.register(input)
      // التسجيل بدون تأكيد إيميل (وضع التطوير) بيفتح جلسة مباشرة
      return created ? refresh() : null
    },
    [refresh],
  )

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo<AuthValue>(
    () => ({ user, loading, isAdmin: user?.role === 'ADMIN', login, register, logout, refresh }),
    [user, loading, login, register, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
