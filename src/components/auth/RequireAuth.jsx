import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#050510]">
        <div className="w-10 h-10 border-2 border-[#00d4ff]/20 border-t-[#00d4ff] rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    // Redirect to login, but save the current location to return to
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
