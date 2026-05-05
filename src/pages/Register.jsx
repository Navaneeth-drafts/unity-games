import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { safeNext } from '../lib/safeNext'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import DashboardBackground from '../components/layout/DashboardBackground'

export function Register() {
  const { user, loading, login, register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = useMemo(() => safeNext(searchParams.get('next')), [searchParams])

  const loginHref = useMemo(() => {
    const q = next && next !== '/app' ? `?next=${encodeURIComponent(next)}` : ''
    return `/login${q}`
  }, [next])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      navigate('/app')
    }
  }, [loading, user, navigate])

  async function onSubmit(e) {
    e.preventDefault()
    setMsg(null)
    setBusy(true)
    try {
      await register(email, password, name)
      navigate('/app')
    } catch (err) {
      // Improved error handling for FastAPI validation errors
      let errorMsg = 'Registration sequence failed.'
      if (err.detail) {
        errorMsg = typeof err.detail === 'string' ? err.detail : JSON.stringify(err.detail)
      } else if (err.message) {
        errorMsg = err.message
      }
      setMsg(errorMsg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen relative overflow-hidden font-grotesk px-4">
      <DashboardBackground />
      
      <div className="auth-terminal arena-frame rounded-sm">
        <div className="arena-corner arena-corner-tl opacity-50"></div>
        <div className="arena-corner arena-corner-tr opacity-50"></div>
        <div className="arena-corner arena-corner-bl opacity-50"></div>
        <div className="arena-corner arena-corner-br opacity-50"></div>

        <div className="auth-terminal-header">
          <Link to="/" className="inline-flex items-center gap-4 no-underline group mb-10">
            <div className="dash-shell-logo-icon">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-black" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="auth-terminal-title !text-2xl">String Arena</span>
          </Link>
          <h1 className="auth-terminal-title neon-heading-gradient">Enrollment</h1>
          <p className="auth-terminal-subtitle">Protocol: Initialize new combatant profile. Enter sector identity.</p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center py-12">
             <div className="status-indicator animate-pulse mb-4">
                <span className="status-dot"></span>
                <span className="status-label">Syncing...</span>
             </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-6 relative z-20">
            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 ml-1">Combatant Name</label>
              <input
                type="text"
                required
                placeholder="Agent Zero"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="neon-input"
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 ml-1">Terminal ID (Email)</label>
              <input
                type="email"
                required
                placeholder="identity@sector.grid"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="neon-input"
                autoComplete="username"
              />
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 ml-1">Access Cipher (Password)</label>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="neon-input"
                autoComplete="new-password"
              />
            </div>
            
            {msg && (
              <div className="bg-magenta-500/10 border border-magenta-500/20 text-[11px] font-black uppercase tracking-widest text-magenta-400 py-4 px-5 rounded-sm flex items-center gap-3 animate-flicker">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {msg}
              </div>
            )}

            <button type="submit" disabled={busy} className="neon-btn-primary w-full py-4 mt-4 shadow-2xl">
              {busy ? 'Initializing Profile...' : 'Initialize Profile'}
            </button>
          </form>
        )}

        <div className="mt-12 pt-8 border-t border-white/5 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
            Profile Exists?{' '}
            <Link to={loginHref} className="text-cyan-400 hover:text-white transition-colors underline-offset-4 underline">
              Establish Uplink
            </Link>
          </p>
          <div className="mt-8">
            <Link to="/" className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 hover:text-white transition-all">
              [ RETURN_TO_ROOT ]
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
