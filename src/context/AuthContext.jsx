import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest, clearTokens, getAccessToken, getRefreshToken, setTokens } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const token = getAccessToken()
    if (!token) {
      setUser(null)
      return
    }
    try {
      const me = await apiRequest('/auth/me')
      // Map balance_cents to credits for the frontend
      me.credits = me.balance_cents
      
      try {
        const agents = await apiRequest('/agents')
        me.agentsOwned = Array.isArray(agents) ? agents : []
      } catch {
        me.agentsOwned = []
      }
      setUser(me)
    } catch {
      setUser(null)
      clearTokens()
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        await refreshUser()
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [refreshUser])

  const login = useCallback(async (email, password) => {
    const tokens = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setTokens(tokens.access_token, tokens.refresh_token)
    await refreshUser()
  }, [refreshUser])

  const register = useCallback(
    async (email, password, displayName) => {
      const tokens = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, display_name: displayName || null }),
      })
      setTokens(tokens.access_token, tokens.refresh_token)
      await refreshUser()
    },
    [refreshUser],
  )

  const logout = useCallback(async () => {
    const refresh = getRefreshToken()
    if (refresh) {
      try {
        await apiRequest('/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refresh_token: refresh }),
        })
      } catch {
        /* ignore */
      }
    }
    clearTokens()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      setUser,
      loading,
      ready: !loading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
