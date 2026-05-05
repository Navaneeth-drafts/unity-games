import { useSearchParams, Link } from 'react-router-dom'
import { getGameById, DEFAULT_GAME_ID, GAMES } from '../data/games'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../api/client'

export function TrainingLab() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const initialGameId = searchParams.get('game') || DEFAULT_GAME_ID
  const [gameId, setGameId] = useState(initialGameId)
  const [algo, setAlgo] = useState('PPO (recommended)')
  const [agentId, setAgentId] = useState('')
  const [agents, setAgents] = useState([])
  const [training, setTraining] = useState(false)
  const [msg, setMsg] = useState(null)
  const [preset, setPreset] = useState('Balanced')

  useEffect(() => {
    if (!user) return
    apiRequest('/agents')
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        setAgents(list)
        if (list.length > 0) setAgentId(list[0].id)
      })
      .catch(() => setAgents([]))
  }, [user])

  async function startTraining() {
    if (!agentId) {
      setMsg('Please select an agent to train')
      return
    }
    setTraining(true)
    setMsg(null)
    try {
      const actualAlgo = algo.includes('PPO') ? 'PPO' : 'SAC'
      await apiRequest(`/agents/${agentId}/train`, { method: 'POST', body: JSON.stringify({ game: gameId, algo: actualAlgo }) })
      setMsg('Training started!')
    } catch (err) {
      setMsg(err.message || 'Training failed')
    } finally {
      setTraining(false)
    }
  }

  const presets = ['Balanced', 'Aggro ladder', 'Eco miner', 'Tournament prep']

  return (
    <div className="p-6 md:p-8 max-w-[1200px] mx-auto font-grotesk pb-16">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 tracking-tight font-syne"><span className="text-gradient">Training</span> lab</h1>
          <p className="text-sm text-slate-400">Pick an agent and a game, then start a training run. Ratings are tracked per game.</p>
        </div>
        <div className="shrink-0">
          <button 
            onClick={startTraining} 
            disabled={training || !user || !agentId} 
            className="neon-btn-primary text-sm"
          >
            {training ? 'Starting...' : 'Start training'}
          </button>
        </div>
      </div>

      {msg && (
        <div className={`mb-6 p-4 rounded-lg border ${msg.includes('started') ? 'bg-[#22c55e]/10 border-[#22c55e]/30 text-[#22c55e]' : 'bg-[#ef4444]/10 border-[#ef4444]/30 text-[#ef4444]'}`}>
          {msg}
        </div>
      )}

      <div className="space-y-6">
        {/* Bind Training Section */}
        <div className="neon-card p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-1">Bind training</h2>
          <p className="text-sm text-[#a7b0c8] mb-6">Select agent and game — learning graphs below track this pair only.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="relative">
              <label className="block text-[10px] font-bold text-[#a7b0c8] uppercase tracking-wider mb-2">Agent</label>
              <select 
                value={agentId} 
                onChange={(e) => setAgentId(e.target.value)} 
                className="w-full bg-[#05060a] border border-[#1a233a] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-[#2d7bff]/50 appearance-none cursor-pointer"
              >
                {agents.length === 0 ? (
                  <option value="">No agents (sign in & buy)</option>
                ) : (
                  agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)
                )}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 top-[28px] flex items-center px-4 text-[#a7b0c8]">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
            <div className="relative">
              <label className="block text-[10px] font-bold text-[#a7b0c8] uppercase tracking-wider mb-2">Game</label>
              <select 
                value={gameId} 
                onChange={(e) => setGameId(e.target.value)} 
                className="w-full bg-[#05060a] border border-[#1a233a] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-[#2d7bff]/50 appearance-none cursor-pointer"
              >
                {GAMES.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 top-[28px] flex items-center px-4 text-[#a7b0c8]">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <label className="block text-[10px] font-bold text-[#a7b0c8] uppercase tracking-wider mb-2">RL Algorithm</label>
            <select 
              value={algo} 
              onChange={(e) => setAlgo(e.target.value)} 
              className="w-full bg-[#05060a] border border-[#1a233a] rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-[#2d7bff]/50 appearance-none cursor-pointer"
            >
              <option value="PPO (recommended)">PPO (recommended)</option>
              <option value="SAC">SAC</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 top-[28px] flex items-center px-4 text-[#a7b0c8]">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
            </div>
            <p className="text-[11px] text-[#a7b0c8] mt-3">
              <span className="border-b border-dotted border-[#a7b0c8]">PPO</span> is the default for most String Agents environments.
            </p>
          </div>
        </div>

        {/* Run Configuration Section */}
        <div className="neon-card p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-1">Run configuration</h2>
          <p className="text-sm text-[#a7b0c8] mb-6">Pick a strategy preset. Each shows expected time and cost band.</p>
          
          <div className="flex flex-wrap gap-3 mb-6">
            {presets.map(p => (
              <button
                key={p}
                onClick={() => setPreset(p)}
                className={`neon-chip text-sm py-2 px-5 ${preset === p ? 'neon-chip--active' : ''}`}
              >
                {p}
              </button>
            ))}
          </div>
          
          <p className="text-xs text-[#a7b0c8]">
            Runs use your included training slot. Typical jobs finish in under an hour in the demo.
          </p>
        </div>

        {/* Learning Curve Section */}
        <div className="neon-card p-6 md:p-8">
          <div className="flex justify-between items-start mb-1">
            <h2 className="text-xl font-bold text-white">Learning curve</h2>
            <span className="text-xs text-[#a7b0c8] hidden sm:block">Eval win rate · last 40 checkpoints</span>
          </div>
          <p className="text-sm text-[#a7b0c8] mb-8">
            Smooth line = stable learning. Spikes often mean <span className="border-b border-dotted border-[#2d7bff] text-[#2d7bff]">exploration</span> noise.
          </p>
          
          <div className="w-full h-40 md:h-48 bg-[#05060a] border border-[#1a233a] rounded-xl mb-6 relative overflow-hidden">
            {/* Faux graph line using an SVG */}
            <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              <polyline 
                points="5,80 15,78 25,78 30,80 35,76 45,73 55,70 65,66 70,67 80,62 85,63 90,60 95,61 100,58 110,61" 
                fill="none" 
                stroke="url(#gradient)" 
                strokeWidth="2" 
                vectorEffect="non-scaling-stroke" 
              />
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2d7bff" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          
          <div className="flex justify-between items-center text-xs font-medium mb-2">
            <span className="text-[#a7b0c8]">Current eval vs baseline</span>
            <span className="text-white">64%</span>
          </div>
          <div className="h-2 w-full bg-[#1a1c23] rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#34d399] to-[#22c55e] rounded-full w-[64%]"></div>
          </div>
        </div>

      </div>
    </div>
  )
}
