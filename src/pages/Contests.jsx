import { Link, useSearchParams } from 'react-router-dom'
import { useState, useEffect, useMemo, memo, useCallback } from 'react'
import { ContestCountdown } from '../components/dashboard/ContestCountdown'
import { apiRequest } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { getGameById } from '../data/games'
import { motion, AnimatePresence } from 'framer-motion'
import { LiveBattleground } from '../components/battle/LiveBattleground'
import { DeploymentSequence } from '../components/battle/DeploymentSequence'

// --- Performance Optimizations ---

// Global High-Speed Cache for persistence across navigation
const contestsCache = {
  data: null,
  timestamp: 0
}

const CACHE_TTL = 60000 // 60 seconds for broad cache
const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''

const tierStyles = {
  starter: 'text-green-400 border-green-500/20 bg-green-500/5',
  pro: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5',
  elite: 'text-magenta-400 border-magenta-500/20 bg-magenta-500/5',
}

const statusStyles = {
  open: 'neon-stat neon-stat--live',
  running: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  settled: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
}

// Memoized Card Component for ultra-fast list rendering
const ContestCard = memo(({ c, onDeploy }) => {
  const gameData = useMemo(() => getGameById(normalize(c.game)), [c.game])
  const [imageLoaded, setImageLoaded] = useState(false)
  
  return (
    <div className="neon-card !p-0 overflow-hidden flex flex-col md:flex-row group transition-all duration-300 hover:shadow-cyan-900/10">
      {/* Game Thumbnail with smooth reveal */}
      <div className="relative w-full md:w-60 h-40 md:h-auto overflow-hidden border-b md:border-b-0 md:border-r border-white/5 bg-black">
        <img 
          src={gameData?.image || '/images/games/logic.png'} 
          alt={c.game} 
          onLoad={() => setImageLoaded(true)}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-1000 ${imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-110'} group-hover:scale-105`} 
        />
        {!imageLoaded && <div className="absolute inset-0 animate-pulse bg-white/5" />}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/30 to-transparent" />
      </div>

      <div className="p-8 flex-1">
        <div className="flex justify-between items-start mb-6">
          <div className="flex gap-3 text-[9px] font-black uppercase tracking-[0.2em]">
            <span className={`px-4 py-1.5 rounded-sm border ${tierStyles[c.pool_tier] || tierStyles.pro}`}>
              {c.pool_tier} Tier
            </span>
            <span className={`px-4 py-1.5 rounded-sm border ${statusStyles[c.status] || statusStyles.open}`}>
              {c.status}
            </span>
          </div>
          {c.status === 'open' && (
            <div className="status-indicator animate-flicker">
              <span className="status-dot"></span>
              <span className="status-label">Locks: <ContestCountdown deadlineIso={c.join_deadline} label="" /></span>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row justify-between md:items-end gap-8 mb-8">
          <div>
            <h2 className="text-3xl font-black text-white mb-2 uppercase tracking-tight group-hover:text-cyan-400 transition-colors duration-500">{c.game}</h2>
            <div className="flex items-center gap-4">
               <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Environment v4.2</span>
               <span className="h-1 w-1 bg-white/10 rounded-full"></span>
               <span className="text-[10px] font-mono text-cyan-400/60 uppercase tracking-widest">ID: {c.id}</span>
            </div>
          </div>
          
          <div className="flex gap-10">
            <div>
              <p className="text-[10px] text-white/30 mb-2 font-black uppercase tracking-[0.2em]">Entry</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-mono font-black text-white tracking-tighter">{(c.entry_fee_cents / 100).toLocaleString()}</span>
                <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">CR</span>
              </div>
            </div>
            <div>
              <p className="text-[10px] text-white/30 mb-2 font-black uppercase tracking-[0.2em]">Pool</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-mono font-black text-white tracking-tighter" style={{ color: 'var(--neon-magenta)' }}>{(c.prize_pool_cents / 100).toLocaleString()}</span>
                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">CR</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8 bg-white/[0.02] p-4 rounded-sm border border-white/5">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
            <span className="text-white/40">Deployment Capacity</span>
            <span className="text-cyan-400">{c.filled_slots} <span className="text-white/10">/</span> {c.max_slots} <span className="text-white/20 ml-3">({c.max_slots - c.filled_slots} AVAILABLE)</span></span>
          </div>
          <div className="neon-progress-track">
            <div 
              className="neon-progress-fill neon-progress-fill--cyan"
              style={{ width: `${(c.filled_slots / Math.max(1, c.max_slots)) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {c.status === 'open' ? (
            <button 
              onClick={() => {
                const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
                const inlineGames = [
                  'gridworld',
                  'soccertwos',
                  'walker',
                  'walljump',
                  'strikersvsgoalie',
                  'pyramids',
                  'cooperativepushblock',
                  'foodcollector',
                  'sorter',
                  'sorther',
                  'match3',
                  'worm',
                  'crawler',
                  'pushblock',
                ]
                if (inlineGames.includes(normalize(c.game))) {
                  onDeploy(c)
                } else {
                  window.location.href = gameData?.battleUrl || `/app/contests/${c.id}/battle`
                }
              }}
              className="neon-btn-primary"
            >
              Initialize Deployment
            </button>
          ) : (
            <Link to={`/app/arena`} className="neon-btn-primary !border-violet-500 !text-violet-400 bg-violet-500/5">
              Review Analytics
            </Link>
          )}
          <a href={gameData?.docUrl || `/app/games/${normalize(c.game)}`} className="neon-btn-outline">
            Tactical Intel
          </a>
          <Link to="/app/arena" className="neon-btn-ghost">
            Live Feed
          </Link>
        </div>
      </div>
    </div>
  )
})

// Upgraded Tactical Skeletons
const ContestSkeleton = () => (
  <div className="arena-frame !p-0 overflow-hidden flex flex-col md:flex-row h-[280px] opacity-40">
    <div className="w-full md:w-60 bg-white/5 animate-pulse h-40 md:h-auto" />
    <div className="p-8 flex-1 space-y-6">
      <div className="flex justify-between">
        <div className="h-4 w-32 bg-white/10 rounded-sm" />
        <div className="h-4 w-24 bg-white/10 rounded-sm" />
      </div>
      <div className="space-y-3">
        <div className="h-10 w-2/3 bg-white/10 rounded-sm" />
        <div className="h-4 w-1/3 bg-white/5 rounded-sm" />
      </div>
      <div className="h-12 w-full bg-white/5 rounded-sm" />
      <div className="flex gap-4">
        <div className="h-10 w-32 bg-white/10 rounded-sm" />
        <div className="h-10 w-32 bg-white/5 rounded-sm" />
      </div>
    </div>
  </div>
)

export function Contests() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const gameFilter = searchParams.get('game')
  
  const gameTabs = useMemo(() => ['All pools', 'GridWorld', 'Push Block', 'Wall Jump', 'Soccer Twos', 'Strikers Vs Goalie', 'Food Collector', 'Match 3', 'Walker', 'Sorther', 'More games'], [])

  // Initial data from cache to prevent blank flashes
  const [allContests, setAllContests] = useState(() => contestsCache.data || [])
  const [loading, setLoading] = useState(!contestsCache.data)
  const [activeTab, setActiveTab] = useState('Open only')
  const [activeGameTab, setActiveGameTab] = useState(() => {
    if (!gameFilter) return 'All pools'
    const found = gameTabs.find(t => normalize(t) === normalize(gameFilter))
    return found || 'All pools'
  })

  // --- Deployment State ---
  const [isDeployed, setIsDeployed] = useState(false)
  const [activeContest, setActiveContest] = useState(null)
  const [isDeploying, setIsDeploying] = useState(false)

  const handleDeploy = useCallback((contest) => {
    setActiveContest(contest)
    setIsDeploying(true)
    
    // Smooth transition delay for the "Deployment Sequence"
    setTimeout(() => {
      setIsDeploying(false)
      setIsDeployed(true)
    }, 2800)
  }, [])

  const handleBackToContests = useCallback(() => {
    setIsDeployed(false)
    setActiveContest(null)
  }, [])

  // Broad Fetch Strategy: Fetch all at once for instant client-side switching
  const fetchData = useCallback(async (force = false) => {
    const now = Date.now()
    if (!force && contestsCache.data && (now - contestsCache.timestamp < CACHE_TTL)) {
      setLoading(false)
      return
    }

    try {
      // Fetching broad dataset for faster client-side interactions
      const data = await apiRequest('/contests')
      const result = Array.isArray(data) ? data : []
      contestsCache.data = result
      contestsCache.timestamp = now
      setAllContests(result)
    } catch (err) {
      console.error('Data Uplink Error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Sync state with URL
  useEffect(() => {
    if (gameFilter) {
      const found = gameTabs.find(t => normalize(t) === normalize(gameFilter))
      if (found) setActiveGameTab(found)
    } else {
      setActiveGameTab('All pools')
    }
  }, [gameFilter, gameTabs])

  const handleGameTabClick = (tab) => {
    setActiveGameTab(tab)
    if (tab === 'All pools') {
      searchParams.delete('game')
    } else {
      searchParams.set('game', normalize(tab))
    }
    setSearchParams(searchParams)
  }

  // Instant Client-side Filtering
  const filteredContests = useMemo(() => {
    return allContests.filter(c => {
      if (activeTab === 'Open only' && c.status !== 'open') return false
      if (activeGameTab !== 'All pools') {
        if (normalize(c.game) !== normalize(activeGameTab)) return false
      }
      return true
    })
  }, [allContests, activeTab, activeGameTab])

  return (
    <div className="p-6 md:p-8 max-w-[1200px] mx-auto font-grotesk pb-16">
      
      {/* Main Content Area with AnimatePresence */}
      <AnimatePresence mode="wait">
        {isDeploying ? (
          <motion.div
            key="deploying"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <DeploymentSequence contest={activeContest} />
          </motion.div>
        ) : isDeployed ? (
          <motion.div
            key="battleground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <LiveBattleground 
              contest={activeContest} 
              onBack={handleBackToContests} 
            />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-12">
              <div>
                <h1 className="neon-page-title neon-heading-gradient">
                  Tournament <span className="text-white/20">Operations</span>
                </h1>
                <p className="neon-page-subtitle !mt-3 max-w-2xl">
                  Choose a sector, pick an agent with a verified neural model, and join the tactical deployment pool before session lock.
                </p>
              </div>
              <div className="shrink-0">
                <Link to="/app/arena" className="neon-btn-outline">
                  Active Feed
                </Link>
              </div>
            </div>

            {/* Info Banner */}
            <div className="flex flex-col sm:flex-row items-center gap-6 mb-12 bg-white/[0.02] border border-white/5 p-6 rounded-sm">
              <div className="status-indicator !p-4 min-w-[220px] w-full sm:w-auto">
                <span className="status-dot"></span>
                <span className="status-label text-white/40">NEXT LOCK IN: <span className="text-white ml-2"><ContestCountdown initialSeconds={78} label="" /></span></span>
              </div>
              <p className="text-sm text-white/40 font-medium leading-relaxed">
                Pools operate on short synchronization windows. <strong className="text-white font-black uppercase tracking-widest text-[10px] ml-1">Protocol:</strong> Re-deployment active if capacity is not reached.
              </p>
            </div>

            {/* Filters Section */}
            <div className="space-y-8 mb-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h3 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Filter by status</h3>
                  <div className="flex gap-2">
                    {['Open only', 'Include past'].map(tab => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`neon-chip !py-2.5 !px-6 ${activeTab === tab ? 'neon-chip--active' : ''}`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
                
                {(activeTab !== 'Open only' || activeGameTab !== 'All pools') && (
                  <button 
                    onClick={() => {
                      setActiveTab('Open only');
                      handleGameTabClick('All pools');
                    }}
                    className="text-[10px] font-black text-magenta-400/60 hover:text-magenta-400 uppercase tracking-widest flex items-center gap-2 transition-all self-end sm:self-auto hover:gap-3"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                    Clear Tactical Filters
                  </button>
                )}
              </div>
              
              <div>
                <h3 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Filter by game environment</h3>
                <div className="flex gap-2 flex-wrap">
                  {gameTabs.map(tab => (
                    <button
                      key={tab}
                      onClick={() => handleGameTabClick(tab)}
                      className={`neon-chip !py-2 !px-4 ${activeGameTab === tab ? 'neon-chip--active' : ''}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Contests List */}
            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => <ContestSkeleton key={i} />)}
              </div>
            ) : filteredContests.length === 0 ? (
              <div className="arena-frame p-20 text-center !bg-transparent !border-white/5">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
                  <svg viewBox="0 0 24 24" className="w-8 h-8 text-white/20" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">Zero matches found</h3>
                <p className="text-white/30 text-sm font-medium">Adjust tactical filters or check global broadcast for upcoming sessions.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredContests.map((c) => (
                  <ContestCard key={c.id} c={c} onDeploy={handleDeploy} />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
