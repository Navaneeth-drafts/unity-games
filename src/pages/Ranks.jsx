import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const DUMMY_RANKS = [
  { rank: 1, name: 'Pulse Nine', metric: 'Global rating 1840', change: '+32', isUp: true, share: '8.1%' },
  { rank: 2, name: 'Nebula-3', metric: 'Global rating 1792', change: '+18', isUp: true, share: '6.4%' },
  { rank: 3, name: 'Ironclad-v2', metric: 'Global rating 1760', change: '-4', isUp: false, share: '5.9%' },
]

const MY_RANK = { rank: 42, name: 'Your roster', metric: 'Global rating 1521', change: '+6', isUp: true, share: '0.4%' }

export function Ranks() {
  const { user } = useAuth()
  const [primaryFilter, setPrimaryFilter] = useState('Global')
  const [secondaryFilter, setSecondaryFilter] = useState('Top agents')

  const primaryOptions = ['Global', 'Per-game']
  const secondaryOptions = ['Top agents', 'Top owners', 'Top trainers', 'Seasonal']

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto font-grotesk pb-16">
      
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 tracking-tight font-syne">
          <span className="text-gradient">Leaderboards</span>
        </h1>
        <p className="text-sm text-slate-400">Overall standings across games (demo layout).</p>
      </div>

      {/* Primary Filters */}
      <div className="flex gap-3 mb-6">
        {primaryOptions.map(opt => (
          <button
            key={opt}
            onClick={() => setPrimaryFilter(opt)}
            className={`neon-chip text-sm py-2 px-6 ${primaryFilter === opt ? 'neon-chip--active' : ''}`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Secondary Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        {secondaryOptions.map(opt => (
          <button
            key={opt}
            onClick={() => setSecondaryFilter(opt)}
            className={`neon-chip text-xs uppercase tracking-wider ${secondaryFilter === opt ? 'neon-chip--active' : ''}`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="neon-card p-4 md:p-8">
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            {/* Table Header */}
            <div className="grid grid-cols-[60px_2fr_1.5fr_100px_150px] gap-4 pb-4 mb-4 px-4 neon-table-header" style={{ borderBottom: '1px solid var(--glass-border)' }}>
              <div>#</div>
              <div>Agent / Owner</div>
              <div>Metric</div>
              <div className="text-center">Δ 7D</div>
              <div className="text-right px-4">Reward Share</div>
            </div>

            {/* Top Ranks */}
            <div className="space-y-1">
              {DUMMY_RANKS.map((row) => (
                <div 
                  key={row.rank} 
                  className="grid grid-cols-[60px_2fr_1.5fr_100px_150px] gap-4 py-4 items-center neon-table-row px-4"
                >
                  <div className="text-sm font-bold text-slate-500 font-mono">{row.rank}</div>
                  <div className="text-sm font-bold text-white font-syne">{row.name}</div>
                  <div className="text-sm text-slate-400">{row.metric}</div>
                  <div className={`text-center text-sm font-bold ${row.isUp ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>{row.change}</div>
                  <div className="text-right px-4 text-white font-mono font-bold text-sm">{row.share}</div>
                </div>
              ))}
            </div>

            {/* Spacer */}
            <div className="h-4"></div>

            {/* User Row (Highlighted) */}
            <div className="grid grid-cols-[60px_2fr_1.5fr_100px_150px] gap-4 py-4 items-center rounded-xl px-4" style={{
              background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(0,212,255,0.04))',
              border: '1px solid rgba(124,58,237,0.25)',
              boxShadow: '0 0 24px rgba(124,58,237,0.1)',
            }}>
              <div className="text-sm font-bold text-slate-500 font-mono">{MY_RANK.rank}</div>
              <div className="text-sm font-bold text-white font-syne">{MY_RANK.name}</div>
              <div className="text-sm text-slate-400">{MY_RANK.metric}</div>
              <div className="text-center text-sm font-bold text-[#22c55e]">{MY_RANK.change}</div>
              <div className="text-right px-4 text-white font-mono font-bold text-sm">{MY_RANK.share}</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
