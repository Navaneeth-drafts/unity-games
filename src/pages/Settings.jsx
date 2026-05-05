import { useAuth } from '../context/AuthContext'
import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiRequest } from '../api/client'

export function Settings() {
  const { user, loading, refreshUser, logout } = useAuth()
  const navigate = useNavigate()
  
  const [displayName, setDisplayName] = useState('')
  const [agentsOwned, setAgentsOwned] = useState(0)
  const [saving, setSaving] = useState(false)

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate('/login')
    }
  }, [user, loading, navigate])

  // Load user data
  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name || '')
      // Fetch owned agents count
      apiRequest('/agents').then(agents => setAgentsOwned(agents.length)).catch(console.error)
    }
  }, [user])

  const handleSave = async () => {
    if (!displayName.trim() || saving) return
    setSaving(true)
    try {
      await apiRequest('/api/user/update', {
        method: 'POST',
        body: JSON.stringify({ display_name: displayName })
      })
      await refreshUser()
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading || !user) {
    return <div className="p-8 text-white font-grotesk">Loading...</div>
  }

  return (
    <div className="p-6 md:p-10 max-w-[1200px] mx-auto font-grotesk pb-20">
      
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-white mb-3 tracking-tight font-syne">Settings</h1>
        <p className="text-sm text-slate-400">Account and profile. Sign in or register on their dedicated pages.</p>
      </div>

      <div className="space-y-8">
        
        {/* Account Section */}
        <div className="glass p-8 rounded-2xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-2 font-syne">Account</h2>
          <p className="text-sm text-slate-400 mb-8 max-w-2xl">
            {user ? `Connected as ${user.email}. Your wallet, contests, and agents are synced.` : 'Wallet, contests, and agents sync when you are signed in. Use the Login or Register page to authenticate.'}
          </p>
          
          <div className="flex flex-wrap gap-4">
            {user ? (
              <button 
                onClick={() => logout()} 
                className="neon-btn-primary px-12 py-3.5 text-sm font-bold flex-1 md:flex-none text-center"
              >
                Sign out
              </button>
            ) : (
              <>
                <Link to="/login" className="neon-btn-primary px-12 py-3.5 text-sm font-bold flex-1 md:flex-none text-center">
                  Sign in
                </Link>
                <Link to="/register" className="glass px-12 py-3.5 rounded-xl border border-white/10 text-white font-bold text-sm flex-1 md:flex-none text-center hover:bg-white/5 transition-colors">
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Profile Section */}
        <div className="glass p-8 rounded-2xl border border-white/10">
          <h2 className="text-xl font-bold text-white mb-2 font-syne">Profile</h2>
          <p className="text-sm text-slate-400 mb-8">
            Name shown on leaderboards and receipts.
          </p>
          
          <div className="flex flex-col md:flex-row md:items-center gap-6 mb-10 max-w-2xl">
            <label className="text-sm font-medium text-slate-300 shrink-0 min-w-[120px]">Display name</label>
            <input 
              type="text" 
              placeholder="Your name" 
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="neon-input w-full"
            />
          </div>

          <button 
            disabled
            className="glass px-8 py-3 rounded-xl border border-white/10 text-slate-500 font-bold text-sm cursor-not-allowed"
          >
            Save (coming soon)
          </button>
        </div>
        
        {/* Back link */}
        <div className="pt-12 flex justify-center">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-sm font-medium group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-translate-x-1"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
            Back to landing page
          </button>
        </div>

      </div>
    </div>
  )
}
