import { useState, useEffect, useRef } from 'react'
import { PushBlockArena } from '../components/arena/PushBlockArena'

// ---------------------------------------------------------------------------
// Arena Page — connects to WebSocket demo and renders PushBlockArena
// ---------------------------------------------------------------------------

export function Arena() {
  const [commentaryOn, setCommentaryOn] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [gameState, setGameState] = useState(null)
  const [commentary, setCommentary] = useState([
    "Arena initialized. Waiting for simulation uplink...",
    "Strategic monitoring active. Connecting to backend...",
  ])

  const wsRef = useRef(null)
  const prevTickRef = useRef(0)

  const isPausedRef = useRef(isPaused)
  isPausedRef.current = isPaused
  const commentaryOnRef = useRef(commentaryOn)
  commentaryOnRef.current = commentaryOn

  // --- WebSocket connection to backend simulation ---
  useEffect(() => {
    let destroyed = false
    let reconnectTimer = null
    let connectDelay = null

    function connect() {
      if (destroyed) return
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
      const wsUrl = `${proto}://${window.location.host}/pushblock/ws/demo`
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        if (destroyed) { ws.close(); return }
        if (commentaryOnRef.current) {
          setCommentary(prev => ["Uplink established. Live simulation feed active.", ...prev.slice(0, 10)])
        }
      }

      ws.onmessage = (evt) => {
        if (isPausedRef.current) return
        try {
          const data = JSON.parse(evt.data)
          setGameState(data)

          // Generate commentary from elimination events
          if (commentaryOnRef.current && data.elimination_events?.length > 0) {
            for (const e of data.elimination_events) {
              const name = data.agents[e.agent_id]?.name || e.agent_id
              const msg = `⚠ ${name} ELIMINATED — fell off the platform at tick ${e.tick}`
              setCommentary(prev => [msg, ...prev.slice(0, 10)])
            }
          }

          // Commentary for match events
          if (commentaryOnRef.current && data.tick > prevTickRef.current) {
            if (data.tick % 100 === 0 && data.tick > 0) {
              const alive = Object.values(data.agents).filter(a => a.alive).length
              const msg = `Tick ${data.tick} — ${alive} agents alive, platform radius: ${data.platform_radius?.toFixed(1)}`
              setCommentary(prev => [msg, ...prev.slice(0, 10)])
            }
            if (data.winner_id) {
              const winner = data.agents[data.winner_id]?.name || data.winner_id
              setCommentary(prev => [`🏆 ${winner} WINS THE MATCH!`, ...prev.slice(0, 10)])
            }
          }
          prevTickRef.current = data.tick || 0
        } catch { /* ignore parse errors */ }
      }

      ws.onclose = () => {
        // Auto-reconnect after match ends (unless component unmounted)
        if (!destroyed) {
          reconnectTimer = setTimeout(connect, 2500)
        }
      }
      ws.onerror = () => {}
    }

    // Delay initial connection by 150ms to survive React StrictMode's
    // immediate unmount/remount cycle (dev-only behavior)
    connectDelay = setTimeout(connect, 150)
    return () => {
      destroyed = true
      clearTimeout(connectDelay)
      clearTimeout(reconnectTimer)
      const ws = wsRef.current
      wsRef.current = null
      if (ws) ws.close()
    }
  }, [])  // No deps — connect once, reconnect on close

  // Derived state
  const agents = gameState?.agents ? Object.values(gameState.agents) : []
  const sorted = [...agents].sort((a, b) => (b.score || 0) - (a.score || 0))
  const leaderId = sorted[0]?.id

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto font-sans pb-16 text-white">

      {/* Header */}
      <header className="neon-page-header flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="neon-page-title neon-heading-gradient">
            Arena <span className="text-white/20">Command</span>
          </h1>
          <p className="neon-page-subtitle">Tactical monitoring of Sector 7-G. Live PushBlock simulation active.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="status-indicator animate-flicker">
            <span className="status-dot"></span>
            <span className="status-label">{isPaused ? 'Sim Suspended' : (gameState ? 'Live Broadcast' : 'Connecting...')}</span>
          </div>
          <button
             onClick={() => setIsPaused(!isPaused)}
             className={`neon-btn-outline !py-2 !px-6 ${isPaused ? 'border-yellow-500 text-yellow-500' : ''}`}
          >
            {isPaused ? 'Resume Sync' : 'Halt Sync'}
          </button>
        </div>
      </header>

      {/* Grid Content */}
      <div className="grid gap-6 xl:grid-cols-[1.15fr_380px] mb-6">

        {/* Left Col (Live Sim) */}
        <div className="arena-frame rounded-lg shadow-2xl flex flex-col min-h-[600px] transition-all duration-700 border-white/10">
          <div className="arena-corner arena-corner-tl"></div>
          <div className="arena-corner arena-corner-tr"></div>
          <div className="arena-corner arena-corner-bl"></div>
          <div className="arena-corner arena-corner-br"></div>

          <div className="relative z-10 w-full flex-1">
             <PushBlockArena gameState={gameState} />

             {/* Overlays */}
             <div className="pointer-events-none absolute left-8 top-8 z-30 flex flex-col gap-4">
                <div className="inline-flex items-center gap-3 rounded-sm px-4 py-2 text-[10px] font-black uppercase tracking-[0.25em] text-white border bg-cyan-600/20 border-cyan-500/40">
                   <span className={`h-2 w-2 rounded-full ${isPaused ? 'bg-yellow-500' : 'bg-white animate-pulse'}`}></span>
                   {isPaused ? 'FEED_PAUSED' : 'LIVE_SPECTATE'}
                </div>

                {/* Platform radius indicator */}
                {gameState && (
                  <div className="bg-black/60 backdrop-blur-md p-4 border border-white/5 rounded-sm min-w-[200px]">
                    <div className="flex justify-between text-[10px] font-mono text-cyan-400 mb-2">
                      <span>PLATFORM</span>
                      <span>{gameState.platform_radius?.toFixed(1)} / 9.0</span>
                    </div>
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${((gameState.platform_radius || 9) / 9.0) * 100}%`,
                          background: (gameState.platform_radius || 9) < 4 ? '#ff3300' : '#00f2ff',
                        }}
                      />
                    </div>
                  </div>
                )}
             </div>

             {/* Bottom agent cards */}
             <div className="absolute bottom-8 left-8 right-8 z-30">
                <div className="flex flex-wrap items-stretch justify-center gap-4 sm:justify-between pointer-events-auto">
                   {sorted.filter(a => a.alive).slice(0, 3).map(agent => (
                     <div key={agent.id} className={`flex-1 min-w-[180px] p-5 border transition-all duration-500 ${agent.id === leaderId ? 'bg-cyan-500/10 border-cyan-500/40' : 'bg-black/80 border-white/5'} backdrop-blur-2xl`}>
                        <div className="flex justify-between items-start mb-4">
                           <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">{agent.id === leaderId ? 'Leader' : 'Combatant'}</span>
                           <div className={`h-1.5 w-1.5 rounded-full ${agent.alive ? 'bg-cyan-400 shadow-[0_0_10px_var(--neon-cyan)]' : 'bg-red-500'}`}></div>
                        </div>
                        <div className="text-xl font-black text-white mb-1 uppercase tracking-tight">{agent.name}</div>
                        <div className="font-mono text-sm text-cyan-400 font-bold mb-4">{(agent.score || 0).toFixed(1)} PTS</div>
                     </div>
                   ))}
                </div>
             </div>
          </div>

          <div className="flex items-center gap-8 bg-black/90 border-t border-white/10 px-8 py-5 relative z-40">
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">
                 Tick: {gameState?.tick || 0} / {gameState?.max_ticks || 1000}
               </span>
            </div>
            <div className="flex gap-6 ml-auto">
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
                 Alive: {agents.filter(a => a.alive).length} / {agents.length}
               </span>
            </div>
          </div>
        </div>

        {/* Right Col (Sidebar) */}
        <div className="space-y-6">

          {/* Match Info */}
          <div className="neon-card !p-8 group">
            <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em] mb-6">Match Status</h3>
            <div className="space-y-6">
               <div>
                  <div className="flex justify-between text-[10px] uppercase font-black text-white/40 mb-3 tracking-widest">
                     <span>Platform Shrink</span>
                     <span className="text-white">{((gameState?.platform_radius || 9) / 9 * 100).toFixed(0)}%</span>
                  </div>
                  <div className="neon-progress-track">
                     <div
                       className="neon-progress-fill neon-progress-fill--cyan"
                       style={{ width: `${((gameState?.platform_radius || 9) / 9) * 100}%` }}
                     />
                  </div>
               </div>
               <div>
                  <div className="flex justify-between text-[10px] uppercase font-black text-white/40 mb-3 tracking-widest">
                     <span>Time Remaining</span>
                     <span className="text-white">{Math.max(0, (gameState?.max_ticks || 1000) - (gameState?.tick || 0))}</span>
                  </div>
                  <div className="neon-progress-track">
                     <div
                       className="neon-progress-fill neon-progress-fill--violet"
                       style={{ width: `${Math.max(0, 100 - ((gameState?.tick || 0) / (gameState?.max_ticks || 1000)) * 100)}%` }}
                     />
                  </div>
               </div>
               {gameState?.block && (
                 <div>
                    <div className="flex justify-between text-[10px] uppercase font-black text-white/40 mb-3 tracking-widest">
                       <span>Block Mass</span>
                       <span className="text-white">{gameState.block.mass?.toFixed(1)} kg</span>
                    </div>
                 </div>
               )}
            </div>
          </div>

          {/* AI commentary */}
          <div className="neon-card !p-8 flex flex-col h-[380px]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em]">Tactical Intel</h3>
              <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_rgba(0,242,255,1)]"></span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {commentary.map((msg, i) => (
                <div key={i} className={`tactical-intel-card ${i === 0 ? 'border-cyan-400 bg-cyan-500/5' : 'border-white/10'}`}>
                  <div className="flex items-center gap-3 mb-2">
                     <span className="font-mono text-[9px] font-black text-cyan-400/40 uppercase tracking-widest">
                        [{new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                     </span>
                     {i === 0 && !isPaused && <span className="h-1 w-1 rounded-full bg-cyan-400 animate-ping"></span>}
                  </div>
                  <div className="text-[11px] leading-relaxed font-bold tracking-tight text-white/90">{msg}</div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Leaderboard Table */}
      <div className="neon-card !p-0">
        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
           <div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Arena Leaderboard</h3>
              <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold mt-2">Live PushBlock Match Rankings</p>
           </div>
           <div className="neon-stat neon-stat--live animate-neon-pulse">
              Active Session
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-white/[0.03] text-[9px] uppercase font-black tracking-[0.3em] text-white/40">
              <tr>
                <th className="px-8 py-6">Pos</th>
                <th className="px-8 py-6">Agent Signature</th>
                <th className="px-8 py-6 text-right">Score</th>
                <th className="px-8 py-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sorted.map((agent, i) => (
                <tr key={agent.id} className={`transition-all duration-300 hover:bg-cyan-400/[0.03] ${agent.id === leaderId ? 'bg-cyan-400/[0.02]' : ''} ${!agent.alive ? 'opacity-40' : ''}`}>
                  <td className="px-8 py-6 font-mono font-black text-cyan-400/40 text-lg">{String(i + 1).padStart(2, '0')}</td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-5">
                       <div className="h-11 w-11 rounded-sm flex items-center justify-center font-black text-sm border transition-all shadow-lg" style={{ backgroundColor: agent.color + '15', color: agent.color, borderColor: agent.color + '44' }}>
                          {agent.name?.charAt(0) || '?'}
                       </div>
                       <div>
                          <div className="font-black text-white tracking-tight uppercase">{agent.name}</div>
                          <div className="text-[9px] text-white/30 uppercase font-black tracking-widest mt-1">
                            {agent.alive ? 'Uplink: Active' : 'ELIMINATED'}
                          </div>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right font-mono font-black text-cyan-400 text-xl tracking-tighter">
                    {(agent.score || 0).toFixed(1)}
                  </td>
                  <td className="px-8 py-6 text-center">
                     <span className={`text-[9px] font-black uppercase px-4 py-2 rounded-sm border transition-all ${
                       gameState?.winner_id === agent.id
                         ? 'bg-yellow-400/10 border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(255,215,0,0.2)]'
                         : agent.alive
                           ? (agent.id === leaderId
                             ? 'bg-cyan-400/10 border-cyan-400/50 text-cyan-400 shadow-[0_0_15px_rgba(0,242,255,0.2)]'
                             : 'bg-white/5 border-white/10 text-white/30')
                           : 'bg-red-500/10 border-red-500/30 text-red-400'
                     }`}>
                       {gameState?.winner_id === agent.id ? '🏆 Winner' : agent.alive ? (agent.id === leaderId ? 'Leader' : 'Active') : 'Eliminated'}
                     </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
