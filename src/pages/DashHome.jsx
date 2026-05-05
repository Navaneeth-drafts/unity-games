import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useWalletBalance } from '../hooks/useWalletBalance'
import { ContestCountdown } from '../components/dashboard/ContestCountdown'
import { TermTip } from '../components/dashboard/TermTip'
import { DEFAULT_GAME_ID, GAMES } from '../data/games'

const recommended = GAMES.filter((g) => g.trending).slice(0, 3)

export function DashHome() {
  const { user, loading: authLoading } = useAuth()
  const { balance, loading: balLoading } = useWalletBalance()
  const liveBalance = authLoading || !user ? null : balLoading ? null : balance !== null ? balance.toLocaleString() : null

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-12 font-grotesk">
      
      {/* Top Command Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Command Center */}
        <div className="lg:col-span-2 arena-frame !border-cyan-500/10 p-10 relative group overflow-hidden">
          <div className="arena-corner arena-corner-tl opacity-50"></div>
          <div className="arena-corner arena-corner-br opacity-50"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 text-[10px] font-black tracking-[0.3em] mb-6 text-cyan-400">
               <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse"></span>
               COMMAND CENTER // TERMINAL_01
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 tracking-tighter uppercase leading-none">
              Control the <span className="neon-heading-gradient">Arena</span>
            </h2>
            <p className="text-white/40 max-w-lg leading-relaxed text-lg font-medium">
              Train neural agents, master physical environments, and dominate timed contest pools. High-integrity deterministic simulations ensure fair play and tactical rewards.
            </p>
            
            <div className="mt-12 flex flex-wrap gap-10">
               <div className="status-indicator !bg-white/5 !border-white/10 !p-6 min-w-[200px]">
                  <div className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-2">Authenticated Credits</div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-3xl font-black text-cyan-400 tracking-tighter">{liveBalance ?? '0.00'}</span>
                    <span className="text-[10px] font-black text-white/40 uppercase">CR</span>
                  </div>
               </div>
               <div className="flex flex-col justify-center">
                  <Link to="/app/arena" className="neon-btn-primary">
                    Enter Tactical View
                  </Link>
               </div>
            </div>
          </div>
        </div>

        {/* Momentum Card */}
        <div className="neon-card p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="arena-corner arena-corner-tr opacity-20"></div>
          <div>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em]">Momentum</h3>
              <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Protocol 04</span>
            </div>
            <p className="text-sm text-white/40 mb-8 font-medium">Streaks reward consistency, not impulse.</p>
            
            <div className="flex items-end gap-3 mb-10">
              <span className="text-7xl font-black text-white leading-none tracking-tighter" style={{
                textShadow: '0 0 40px rgba(0,242,255,0.2)',
              }}>7</span>
              <span className="text-[10px] font-black text-white/30 uppercase tracking-widest pb-2">Day Sync</span>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between text-[10px] text-white/20 mb-3 font-black uppercase tracking-widest">
              <span>Sync Progress</span>
              <span className="text-cyan-400">45%</span>
            </div>
            <div className="neon-progress-track">
              <div className="neon-progress-fill neon-progress-fill--cyan" style={{ width: '45%' }}></div>
            </div>
          </div>
        </div>
      </section>

      {/* Games Hub Section */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="neon-page-title neon-heading-gradient text-2xl sm:text-3xl">
              Battle <span className="text-white/20">Sectors</span>
            </h2>
            <p className="neon-page-subtitle !mt-2">Deploy agents to active contest pools across {GAMES.length} environments.</p>
          </div>
          <div className="flex gap-4">
            <Link to="/app/games" className="neon-btn-ghost">
              Archive
            </Link>
            <Link to="/app/contests" className="neon-btn-primary">
              Join Match
            </Link>
          </div>
        </div>

        {/* Horizontal Games List */}
        <div className="relative">
          <div className="flex overflow-x-auto pb-8 gap-6 hide-scrollbar snap-x">
            {GAMES.map((g) => (
              <div key={g.id} className="snap-start flex-shrink-0 w-[280px] neon-card !p-6">
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Active Sector</span>
                    {g.trending && <span className="neon-stat neon-stat--hot">Hot</span>}
                  </div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight font-syne">{g.name}</h3>
                  <p className="text-xs text-white/30 mt-2 line-clamp-1">{g.tagline}</p>
                </div>
                <div className="flex gap-3">
                  <Link to={`/app/contests?game=${g.id}`} className="neon-btn-primary !py-2 !px-0 flex-1">
                    Deploy
                  </Link>
                  <Link to={`/app/games/${g.id}`} className="neon-btn-ghost !p-2">
                    <span className="sr-only">Details</span>
                    +
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Next Contest Window Banner */}
      <section className="neon-card !p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">Active Deployment Window</h3>
          <p className="text-sm text-white/40 font-medium">Pools run on a schedule — lock in your agent before the countdown ends.</p>
        </div>
        <div className="flex items-center gap-6 shrink-0">
          <div className="status-indicator !p-4">
            <span className="status-dot"></span>
            <span className="status-label">UPLINK LOCKS: <span className="text-white ml-2"><ContestCountdown initialSeconds={247} label="" /></span></span>
          </div>
          <Link to="/app/contests" className="neon-btn-primary !border-magenta-500 !text-magenta-400 bg-magenta-500/5">
            Quick Deployment
          </Link>
        </div>
      </section>

      {/* Recommended Contests */}
      <section className="pb-12">
        <h2 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-6">Strategic Recommendations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommended.map((g) => (
            <div key={g.id} className="neon-card !p-8 flex flex-col justify-between h-full group">
              <div>
                <p className="text-[10px] font-black text-cyan-400 mb-3 tracking-[0.2em] uppercase">High Traffic</p>
                <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight group-hover:text-cyan-400 transition-colors">{g.name}</h3>
                <p className="text-sm text-white/40 mb-6 font-medium">{g.tagline}</p>
              </div>
              <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest">
                <Link to={`/app/contests?game=${g.id}`} className="text-cyan-400 hover:text-white transition-colors">View Pools</Link>
                <span className="text-white/10">|</span>
                <Link to={`/app/train?game=${g.id}`} className="text-white/30 hover:text-white transition-colors">Deploy Training</Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
