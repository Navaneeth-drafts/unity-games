import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { BattleSim } from './BattleSim'
import { PushBlockSim } from './PushBlockSim'
import { SoccerSim } from './SoccerSim'
import { WalkerSim } from './WalkerSim'
import { WallJumpSim } from './WallJumpSim'
import { StrikersVsGoalieSim } from './StrikersVsGoalieSim'
import { PyramidsSim } from './PyramidsSim'
import { FoodCollectorSim } from './FoodCollectorSim'
import { SorterSim } from './SorterSim'
import { Match3Sim } from './Match3Sim'
import { WormSim } from './WormSim'
import { CrawlerSim } from './CrawlerSim'

export function LiveBattleground({ contest, onBack }) {
  const isPushBlock = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'pushblock'
  }, [contest])

  const isSoccerTwos = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'soccertwos'
  }, [contest])

  const isWalker = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'walker'
  }, [contest])

  const isWallJump = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'walljump'
  }, [contest])

  const isStrikersVsGoalie = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'strikersvsgoalie'
  }, [contest])

  const isCooperativePushBlock = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'cooperativepushblock'
  }, [contest])

  const isPyramids = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'pyramids'
  }, [contest])

  const isGridWorld = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'gridworld'
  }, [contest])

  const isFoodCollector = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'foodcollector'
  }, [contest])

  const isSorter = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    const normalized = normalize(contest?.game)
    return normalized === 'sorter' || normalized === 'sorther'
  }, [contest])

  const isMatch3 = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'match3'
  }, [contest])

  const isWorm = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'worm'
  }, [contest])

  const isCrawler = useMemo(() => {
    const normalize = (s) => s?.toLowerCase().replace(/\s+/g, '') || ''
    return normalize(contest?.game) === 'crawler'
  }, [contest])

  // Mock Simulation State - Enhanced for 1:1 replica
  const [agents, setAgents] = useState([
    { id: '1', name: 'Alpha-X', color: "#3b82f6", score: 1420, w: 92, l: 48, lastRound: 'Win', momentum: 85, targetPos: [2, 0.4, 2], size: [0.8, 0.8, 0.8] },
    { id: '2', name: 'Beta-Prime', color: "#8b5cf6", score: 1380, w: 88, l: 52, lastRound: 'Loss', momentum: 78, targetPos: [-2, 0.4, 2], size: [0.8, 0.8, 0.8] },
    { id: '3', name: 'Gamma-Ray', color: "#10b981", score: 1150, w: 75, l: 65, lastRound: 'Win', momentum: 92, targetPos: [2, 0.4, -2], size: [0.8, 0.8, 0.8] },
    { id: '4', name: 'Delta-V', color: "#f59e0b", score: 980, w: 62, l: 78, lastRound: 'Loss', momentum: 45, targetPos: [-2, 0.4, -2], size: [0.8, 0.8, 0.8] },
    { id: '5', name: 'Epsilon-9', color: "#ef4444", score: 850, w: 55, l: 85, lastRound: 'Loss', momentum: 30, targetPos: [0, 0.4, 0], size: [0.8, 0.8, 0.8] }
  ])

  const [blockPos, setBlockPos] = useState([0, 0.75, 0])
  const [ballPos, setBallPos] = useState([0, 0.5, 0])
  const [foodItems, setFoodItems] = useState([
    { position: [2, 0.5, 3], color: "#22c55e" },
    { position: [-4, 0.5, 5], color: "#22c55e" },
    { position: [6, 0.5, -2], color: "#22c55e" },
    { position: [-1, 0.5, -6], color: "#22c55e" },
    { position: [0, 0.5, 0], color: "#22c55e" },
  ])
  const [sortingItems, setSortingItems] = useState([
    { position: [-2, 0.25, -2], color: "#ef4444" },
    { position: [2, 0.25, -2], color: "#3b82f6" },
    { position: [0, 0.25, 2], color: "#10b981" },
    { position: [-4, 0.25, 4], color: "#ef4444" },
    { position: [4, 0.25, 4], color: "#3b82f6" },
  ])
  const [match3Grid, setMatch3Grid] = useState([
    { position: [-1.5, 2, 0], type: 0, color: "#ef4444" },
    { position: [-0.5, 2, 0], type: 1, color: "#3b82f6" },
    { position: [0.5, 2, 0], type: 2, color: "#10b981" },
    { position: [1.5, 2, 0], type: 0, color: "#f59e0b" },
    { position: [-1.5, 1, 0], type: 2, color: "#8b5cf6" },
    { position: [-0.5, 1, 0], type: 0, color: "#ef4444" },
    { position: [0.5, 1, 0], type: 1, color: "#3b82f6" },
    { position: [1.5, 1, 0], type: 2, color: "#10b981" },
  ])
  const [wormFood, setWormFood] = useState([
    [2, 0.4, 2], [-4, 0.4, 6], [8, 0.4, -3], [-6, 0.4, -8], [0, 0.4, 0]
  ])
  const leaderId = useMemo(() => [...agents].sort((a, b) => b.score - a.score)[0].id, [agents])

  useEffect(() => {
    const interval = setInterval(() => {
      setAgents(prev => {
        const newAgents = prev.map(agent => {
          if (Math.random() > 0.6) {
            const tx = (Math.random() - 0.5) * (isPushBlock ? 25 : 15)
            const tz = (Math.random() - 0.5) * (isPushBlock ? 25 : 15)
            const won = Math.random() > 0.5
            const newTarget = [tx, 0.4, tz]
            
            // Special handling for worm segments
            let segments = agent.segments
            if (isWorm) {
              if (!segments) {
                segments = [[tx, 0.4, tz], [tx-1, 0.4, tz], [tx-2, 0.4, tz], [tx-3, 0.4, tz]]
              } else {
                // Shift segments
                const newHead = [tx, 0.4, tz]
                segments = [newHead, ...segments.slice(0, 5)]
              }
            }

            return { 
              ...agent, 
              targetPos: newTarget,
              segments,
              score: agent.score + (won ? 10 : 0),
              w: agent.w + (won ? 1 : 0),
              l: agent.l + (won ? 0 : 1),
              lastRound: won ? 'Win' : 'Loss',
              momentum: Math.min(100, Math.max(0, agent.momentum + (won ? 5 : -5)))
            }
          }
          return agent
        })
        return newAgents
      })

      if ((isPushBlock || isCooperativePushBlock) && Math.random() > 0.8) {
        setBlockPos([(Math.random() - 0.5) * 15, 0.75, (Math.random() - 0.5) * 15])
      }
      if (isSoccerTwos || isStrikersVsGoalie) {
        setBallPos([(Math.random() - 0.5) * 18, 0.5, (Math.random() - 0.5) * 12])
      }
      if (isFoodCollector && Math.random() > 0.7) {
        setFoodItems(prev => prev.map(item => ({
          ...item,
          position: Math.random() > 0.8 ? [(Math.random() - 0.5) * 15, 0.5, (Math.random() - 0.5) * 15] : item.position
        })))
      }
      if (isSorter && Math.random() > 0.7) {
        setSortingItems(prev => prev.map(item => ({
          ...item,
          position: Math.random() > 0.8 ? [(Math.random() - 0.5) * 15, 0.25, (Math.random() - 0.5) * 15] : item.position
        })))
      }
      if (isMatch3 && Math.random() > 0.5) {
        setMatch3Grid(prev => prev.map(gem => ({
          ...gem,
          type: Math.random() > 0.9 ? Math.floor(Math.random() * 3) : gem.type,
          color: Math.random() > 0.9 ? ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"][Math.floor(Math.random() * 5)] : gem.color
        })))
      }
      if (isWorm && Math.random() > 0.8) {
        setWormFood(prev => prev.map(f => Math.random() > 0.7 ? [(Math.random()-0.5)*20, 0.4, (Math.random()-0.5)*20] : f))
      }
    }, 2000)
    return () => clearInterval(interval)
  }, [isPushBlock, isSoccerTwos, isStrikersVsGoalie, isCooperativePushBlock, isFoodCollector, isSorter, isMatch3, isWorm, isCrawler])

  return (
    <div className="flex flex-col gap-8 text-white animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* Header / Navigation */}
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-cyan-400 transition-all group"
        >
          <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Contests
        </button>
        <div className="flex items-center gap-4">
          <div className="status-indicator">
            <span className="status-dot"></span>
            <span className="status-label">LIVE FEED SYNCHRONIZED</span>
          </div>
        </div>
      </div>

      {/* Match HUD - 1:1 Replica Style */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-[1px] bg-white/5 border border-white/5 rounded-sm overflow-hidden shadow-2xl">
        {[
          { label: 'CONTEST ID', value: `#${contest?.id || '15'}`, color: 'text-white' },
          { label: 'STATUS', value: 'LIVE_SIMULATION', color: 'text-cyan-400' },
          { label: 'AGENT POOL', value: `${contest?.filled_slots || 32} ENTRIES`, color: 'text-white' },
          { label: 'ENVIRONMENT', value: `${(contest?.game || 'ARENA').toUpperCase()} V4.2`, color: 'text-magenta-400' }
        ].map((item, i) => (
          <div key={i} className="bg-[#0a0c12] p-6 flex flex-col gap-2">
            <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em]">{item.label}</span>
            <span className={`text-xl font-black uppercase tracking-tighter ${item.color}`}>{item.value}</span>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Battleground (Spans 2 columns) */}
        <div className="lg:col-span-2 space-y-8">
          <div className="relative aspect-video rounded-sm overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            <div className="absolute inset-0 z-10 pointer-events-none border-[12px] border-[#0a0c12]"></div>
            
            {/* The Simulation — routes all 12 inline games */}
            {isCrawler ? (
              <CrawlerSim agents={agents} leaderId={leaderId} />
            ) : isWorm ? (
              <WormSim agents={agents} leaderId={leaderId} food={wormFood} />
            ) : isMatch3 ? (
              <Match3Sim agents={agents} leaderId={leaderId} grid={match3Grid} />
            ) : isSorter ? (
              <SorterSim agents={agents} leaderId={leaderId} items={sortingItems} />
            ) : isFoodCollector ? (
              <FoodCollectorSim agents={agents} leaderId={leaderId} foodItems={foodItems} />
            ) : isCooperativePushBlock ? (
              <PushBlockSim agents={agents} leaderId={leaderId} blockPos={blockPos} />
            ) : isStrikersVsGoalie ? (
              <StrikersVsGoalieSim agents={agents} leaderId={leaderId} ballPos={ballPos} />
            ) : isWallJump ? (
              <WallJumpSim agents={agents} leaderId={leaderId} />
            ) : isWalker ? (
              <WalkerSim agents={agents} leaderId={leaderId} />
            ) : isSoccerTwos ? (
              <SoccerSim agents={agents} leaderId={leaderId} ballPos={ballPos} />
            ) : isPyramids ? (
              <PyramidsSim agents={agents} leaderId={leaderId} />
            ) : isPushBlock ? (
              <PushBlockSim agents={agents} leaderId={leaderId} blockPos={blockPos} />
            ) : (
              // Fallback — also covers GridWorld (BattleSim)
              <BattleSim agents={agents} leaderId={leaderId} />
            )}

            {/* Overlays */}
            <div className="absolute top-8 left-8 z-20">
              <div className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-sm flex items-center gap-4">
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-cyan-400 uppercase tracking-widest mb-1">Current Sector</span>
                  <span className="text-xs font-bold font-mono">SECTOR_7G_STABLE</span>
                </div>
                <div className="h-8 w-[1px] bg-white/10"></div>
                <div className="flex flex-col">
                  <span className="text-[8px] font-black text-white/20 uppercase tracking-widest mb-1">Simulation Speed</span>
                  <span className="text-xs font-bold font-mono">1.0x (RT)</span>
                </div>
              </div>
            </div>

            <div className="absolute bottom-8 right-8 z-20">
               <div className="bg-black/80 backdrop-blur-md border-r-4 border-cyan-400 p-5 text-right min-w-[200px]">
                  <span className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.2em]">Live_Leader</span>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">{agents.find(a => a.id === leaderId)?.name}</h3>
               </div>
            </div>
          </div>

          {/* How it works Panel */}
          <div className="bg-white/5 backdrop-blur-md border border-white/5 rounded-2xl p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-cyan-400/10 flex items-center justify-center border border-cyan-400/20">
                <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-black uppercase tracking-tight text-white">How this feed works</h3>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <p className="text-sm text-white/60 leading-relaxed font-medium">
                  This is a live tactical feed of the <strong className="text-white">{contest?.game || 'Cooperative Push Block'}</strong> contest environment. Agents are deployed into a high-fidelity 3D simulation where they must coordinate and compete to manipulate objects within the sector.
                </p>
                <div className="flex gap-4">
                  <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Protocol V4.2</span>
                  <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">//</span>
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Neural Sync Stable</span>
                </div>
              </div>
              <div className="bg-black/20 p-6 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-4 font-mono">Status_Report</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-white/40 font-mono">Uplink Quality</span>
                    <span className="text-green-400 font-mono font-bold">100% EXCELLENT</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-white/40 font-mono">Frame Latency</span>
                    <span className="text-cyan-400 font-mono font-bold">12ms</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Tactical Rankings */}
        <div className="bg-[#0a0c12]/80 backdrop-blur-xl border border-white/5 rounded-sm flex flex-col shadow-2xl">
          <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-[0.4em] text-white/40">Tactical_Ranking</h3>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              <span className="text-[9px] font-mono text-cyan-400 font-black">LIVE</span>
            </div>
          </div>
          
          <div className="flex-1 overflow-auto">
            <table className="w-full text-[10px] font-black uppercase tracking-[0.1em]">
              <thead className="text-white/20 bg-black/40">
                <tr>
                  <th className="p-5 text-left font-black">#</th>
                  <th className="p-5 text-left font-black">AGENT_SIGNATURE</th>
                  <th className="p-5 text-right font-black">SCORE</th>
                  <th className="p-5 text-center font-black">W/L</th>
                  <th className="p-5 text-right font-black">RESULT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[...agents].sort((a, b) => b.score - a.score).map((agent, i) => (
                  <tr key={agent.id} className={`group transition-all hover:bg-cyan-400/[0.04] ${i === 0 ? 'bg-cyan-400/[0.02]' : ''}`}>
                    <td className="p-5 text-white/20 font-mono">
                      {i === 0 ? <span className="text-cyan-400">★</span> : i + 1}
                    </td>
                    <td className="p-5">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-1 h-3 rounded-full" style={{ backgroundColor: agent.color }}></div>
                          <span className="text-white group-hover:text-cyan-400 transition-colors tracking-tighter">{agent.name}</span>
                        </div>
                        {/* Momentum Bar */}
                        <div className="w-24 h-[3px] bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${agent.momentum}%` }}
                            className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                          />
                        </div>
                      </div>
                    </td>
                    <td className="p-5 text-right font-mono text-yellow-400 text-sm">{agent.score}</td>
                    <td className="p-5 text-center text-white/40 font-mono">
                      {agent.w} <span className="text-white/5">/</span> {agent.l}
                    </td>
                    <td className="p-5 text-right">
                      <span className={`px-2 py-1 rounded-[2px] text-[8px] font-black border ${
                        agent.lastRound === 'Win' 
                        ? 'text-green-400 border-green-500/20 bg-green-500/5' 
                        : 'text-red-400 border-red-500/20 bg-red-500/5'
                      }`}>
                        {agent.lastRound}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-6 bg-black/40 border-t border-white/5">
            <button className="w-full neon-btn-outline !py-3 !text-[10px] uppercase tracking-[0.2em] opacity-40 cursor-not-allowed">
              Tactical_History_Locked
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}
