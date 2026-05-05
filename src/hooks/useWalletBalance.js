import { useAuth } from '../context/AuthContext'

/**
 * useWalletBalance Hook
 * 
 * ✅ SINGLE SOURCE OF TRUTH: 
 * This hook now reads directly from the global user state in AuthContext.
 * Any updates via setUser() in any page will reflect here instantly.
 */
export function useWalletBalance() {
  const { user, loading } = useAuth()

  // Always use the credits (or balance_cents) from the shared user object
  // Map balance_cents to balance for compatibility
  const balance = user ? (user.credits ?? user.balance_cents ?? 0) : 0

  return { 
    balance, 
    loading: loading,
    formatted: balance.toLocaleString()
  }
}
