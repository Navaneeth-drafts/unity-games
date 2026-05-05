import React from 'react'
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useWalletBalance } from '../../hooks/useWalletBalance'
import DashboardBackground from './DashboardBackground'
import { 
  Home, Gamepad2, Trophy, ShoppingBag, Users, Crosshair, 
  Dumbbell, Server, RefreshCw, Wallet, BarChart3, Settings,
  ArrowLeft
} from 'lucide-react'

const nav = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/games', label: 'Games', icon: Gamepad2 },
  { to: '/app/contests', label: 'Contests', icon: Trophy },
  { to: '/app/buy', label: 'Buy Agent', icon: ShoppingBag },
  { to: '/app/agents', label: 'My Agents', icon: Users },
  { to: '/app/arena', label: 'Battleground', icon: Crosshair },
  { to: '/app/train', label: 'Train', icon: Dumbbell },
  { to: '/app/vps', label: 'VPS Control', icon: Server },
  { to: '/app/marketplace', label: 'Resale', icon: RefreshCw },
  { to: '/app/wallet', label: 'Wallet', icon: Wallet },
  { to: '/app/leaderboard', label: 'Ranks', icon: BarChart3 },
  { to: '/app/settings', label: 'Settings', icon: Settings },
]

export function DashboardShell() {
  const loc = useLocation()
  const { user, loading: authLoading, logout } = useAuth()
  const { formatted, loading: balLoading } = useWalletBalance()

  const creditsAmount = authLoading || balLoading ? '…' : formatted
  const initials =
    user?.display_name?.slice(0, 2).toUpperCase() ||
    user?.email?.slice(0, 2).toUpperCase() ||
    '—'

  return (
    <div className="dash-shell-root">
      {/* Animated cinematic background */}
      <DashboardBackground />

      {/* Sidebar */}
      <aside className="dash-shell-sidebar">
        {/* Logo */}
        <div className="dash-shell-logo">
          <div className="dash-shell-logo-icon">
            <div className="dash-shell-logo-diamond"></div>
          </div>
          <div>
            <h1 className="dash-shell-logo-title">
              String<span className="text-gradient">Arena</span>
            </h1>
            <p className="dash-shell-logo-sub">AI COMPETITION</p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="dash-shell-nav custom-scrollbar">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `dash-shell-nav-link ${isActive ? 'dash-shell-nav-link--active' : ''}`
              }
            >
              <item.icon className="dash-shell-nav-icon" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        
        {/* Sidebar Footer */}
        <div className="dash-shell-sidebar-footer">
          <Link to="/" className="dash-shell-back-link">
            <ArrowLeft style={{ width: 14, height: 14 }} />
            Back to landing
          </Link>
        </div>
        <div className="dash-shell-sidebar-tip">
          Train agents, join pools, track<br/>credits in Wallet.
        </div>
      </aside>

      {/* Main Content */}
      <div className="dash-shell-main">
        
        {/* Topbar */}
        <header className="dash-shell-topbar">
          <div className="dash-shell-topbar-status">
            <div className="status-indicator">
              <span className="status-dot"></span>
              <span className="status-label">Signal: Nominal</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 opacity-30 text-[10px] font-bold uppercase tracking-widest">
              <span>Sector 7-G</span>
              <span className="h-1 w-1 rounded-full bg-white"></span>
              <span>Live Uplink</span>
            </div>
          </div>
          
          <div className="dash-shell-topbar-right">
            {authLoading ? (
              <span className="dash-shell-topbar-loading">…</span>
            ) : user ? (
              <>
                <NavLink to="/app/wallet" className="dash-shell-credits-badge">
                  <span className="dash-shell-credits-label">Credits</span>
                  <span className="dash-shell-credits-value">{creditsAmount}</span>
                </NavLink>

                <NavLink to="/app/settings" className="dash-shell-avatar">
                  {initials}
                </NavLink>

                <button
                  type="button"
                  onClick={() => void logout()}
                  className="dash-shell-btn-signout"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/register" className="dash-shell-btn-signout">
                  Register
                </NavLink>
                <NavLink to="/login" className="dash-shell-btn-signin">
                  Access
                </NavLink>
              </>
            )}
          </div>
        </header>

        {/* Scrollable Area */}
        <main className="dash-shell-content custom-scrollbar">
          <Outlet key={loc.pathname} />
        </main>

        {/* Mobile Nav Bar */}
        <nav className="dash-shell-mobile-bar">
          {nav.slice(0, 4).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `dash-shell-mobile-link ${isActive ? 'dash-shell-mobile-link--active' : ''}`
              }
            >
              <item.icon style={{ width: 20, height: 20 }} />
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/app/settings" className={({ isActive }) => `dash-shell-mobile-link ${isActive ? 'dash-shell-mobile-link--active' : ''}`}>
             <Settings style={{ width: 20, height: 20 }} />
             More
          </NavLink>
        </nav>
      </div>
    </div>
  )
}
