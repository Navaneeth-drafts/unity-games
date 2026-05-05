import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const DUMMY_RANKS = [
  { rank: 1, name: 'Pulse Nine', metric: 'Global rating 1840', change: '+32', changeColor: 'text-[#22c55e]', share: '8.1%' },
  { rank: 2, name: 'Nebula-3', metric: 'Global rating 1792', change: '+18', changeColor: 'text-[#22c55e]', share: '6.4%' },
  { rank: 3, name: 'Ironclad-v2', metric: 'Global rating 1760', change: '-4', changeColor: 'text-[#ef4444]', share: '5.9%' },
]

const MY_RANK = { rank: 42, name: 'Your roster', metric: 'Global rating 1521', change: '+6', changeColor: 'text-[#22c55e]', share: '0.4%' }

export function Leaderboard() {
  const { user } = useAuth()
  const [primaryFilter, setPrimaryFilter] = useState('Global')
  const [secondaryFilter, setSecondaryFilter] = useState('Top agents')

  const primaryOptions = ['Global', 'Per-game']
  const secondaryOptions = ['Top agents', 'Top owners', 'Top trainers', 'Seasonal']

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto font-sans pb-16">
      
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 tracking-tight">Leaderboards</h1>
        <p className="text-sm text-[#a7b0c8]">Overall standings across games (demo layout).</p>
      </div>

      {/* Primary Filters */}
      <div className="flex gap-3 mb-6">
        {primaryOptions.map(opt => (
          <button
            key={opt}
            onClick={() => setPrimaryFilter(opt)}
            className={`text-sm font-semibold py-2 px-6 rounded-full transition-all duration-200 ${
              primaryFilter === opt
                ? 'bg-[#2d7bff] text-white shadow-[0_0_15px_rgba(45,123,255,0.3)]'
                : 'bg-[#1a1c23] border border-[#ffffff14] text-[#a7b0c8] hover:text-white hover:border-[#ffffff2a]'
            }`}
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
            className={`text-xs font-bold py-1.5 px-5 rounded-lg border transition-all duration-200 uppercase tracking-wider ${
              secondaryFilter === opt
                ? 'bg-[#1a2b53]/40 border-[#2d7bff] text-white shadow-[0_0_10px_rgba(45,123,255,0.15)]'
                : 'bg-[#1a1c23]/50 border-[#ffffff0a] text-[#a7b0c8] hover:text-white hover:border-[#ffffff14]'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="bg-[#0b0d14] border border-[#1a233a] rounded-2xl overflow-hidden p-4 md:p-8">
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            {/* Table Header */}
            <div className="grid grid-cols-[60px_2fr_1.5fr_100px_150px] gap-4 pb-4 border-b border-[#ffffff0a] text-[10px] font-bold text-[#a7b0c8] uppercase tracking-widest mb-4 px-4">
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
                  className="grid grid-cols-[60px_2fr_1.5fr_100px_150px] gap-4 py-4 items-center border-b border-[#ffffff05] hover:bg-[#ffffff03] transition-colors px-4"
                >
                  <div className="text-sm font-bold text-[#a7b0c8] font-mono">{row.rank}</div>
                  <div className="text-sm font-bold text-white">{row.name}</div>
                  <div className="text-sm text-[#a7b0c8]">{row.metric}</div>
                  <div className={`text-center text-sm font-bold ${row.changeColor}`}>{row.change}</div>
                  <div className="text-right px-4 text-white font-mono font-bold text-sm">{row.share}</div>
                </div>
              ))}
            </div>

            {/* Spacer */}
            <div className="h-4"></div>

            {/* User Row (Highlighted) */}
            <div className="grid grid-cols-[60px_2fr_1.5fr_100px_150px] gap-4 py-4 items-center bg-gradient-to-r from-[#1a2b53]/40 to-[#0b0d14] border border-[#2d7bff]/40 rounded-xl transition-colors shadow-[0_0_20px_rgba(45,123,255,0.1)] px-4">
              <div className="text-sm font-bold text-[#a7b0c8] font-mono">{MY_RANK.rank}</div>
              <div className="text-sm font-bold text-white">{MY_RANK.name}</div>
              <div className="text-sm text-[#a7b0c8]">{MY_RANK.metric}</div>
              <div className={`text-center text-sm font-bold ${MY_RANK.changeColor}`}>{MY_RANK.change}</div>
              <div className="text-right px-4 text-white font-mono font-bold text-sm">{MY_RANK.share}</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
