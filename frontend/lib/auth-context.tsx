'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import type { User, RegisterData } from './types'
import { api, clearStoredToken, hasStoredToken } from './api'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  register: (data: RegisterData) => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function restoreSession() {
      if (!hasStoredToken()) {
        setIsLoading(false)
        return
      }

      try {
        const currentUser = await api.auth.me()
        setUser(currentUser)
      } catch {
        clearStoredToken()
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    void restoreSession()
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    await api.auth.login(email, password)
    const currentUser = await api.auth.me()
    setUser(currentUser)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    clearStoredToken()
  }, [])

  const register = useCallback(
    async (data: RegisterData) => {
      await api.auth.register(data)
      await login(data.email, data.password)
    },
    [login]
  )

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
