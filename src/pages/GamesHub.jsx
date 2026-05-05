import { Link } from 'react-router-dom'
import { GAMES, GAME_CATEGORIES } from '../data/games'
import { useState } from 'react'

const GameCardHub = ({ game }) => {
  return (
    <div className="neon-card overflow-hidden flex flex-col justify-between h-full group min-h-[400px]">
      {/* Game Preview Image */}
      <div className="relative h-40 w-full overflow-hidden border-b" style={{ borderColor: 'var(--glass-border)' }}>
        <img 
          src={game.image} 
          alt={game.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-60" />
      </div>

      <div className="p-5 flex-1">
        {/* Badges Row */}
        <div className="flex items-center gap-2 mb-3 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider flex-wrap">
          <span className="neon-stat neon-stat--live">{game.difficulty}</span>
          <span className="text-slate-500">{game.category}</span>
          {game.trending && <span className="neon-stat neon-stat--hot">HOT</span>}
          {game.isNew && <span className="neon-stat neon-stat--new">NEW</span>}
        </div>
        
        {/* Breadcrumb / Title */}
        <div className="text-[10px] font-semibold mb-1" style={{ color: 'var(--neon-blue)' }}>
          String Agents · {game.name}
        </div>
        <h3 className="text-xl font-bold text-white mb-1 tracking-tight font-syne">{game.name}</h3>
        <p className="text-xs text-slate-500 mb-4 line-clamp-2">{game.tagline}</p>
        
        {/* Stats Row */}
        <div className="flex items-center gap-2 mb-5 text-[10px] font-bold">
          <span className="neon-stat neon-stat--live">Contests live</span>
          <span className="text-slate-500">{(game.agentsLive >= 1000 ? (game.agentsLive/1000).toFixed(1) : game.agentsLive)}k agents live</span>
        </div>
      </div>
      
      {/* Buttons */}
      <div className="grid grid-cols-4 gap-2 mt-auto p-5 pt-0 w-full">
        <Link 
          to={`/app/contests?game=${game.id}`} 
          className="neon-btn-primary col-span-2 text-[10px] font-bold whitespace-nowrap h-9 px-2"
        >
          Enter contest
        </Link>
        
        <Link 
          to={game.docUrl ? game.docUrl : `/app/games/${game.id}`} 
          className="neon-btn-ghost col-span-1 text-[10px] font-bold whitespace-nowrap h-9 px-1"
          {...(game.docUrl ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          Details
        </Link>
        
        <Link 
          to={`/app/train?game=${game.id}`} 
          className="neon-btn-ghost col-span-1 text-[10px] font-bold whitespace-nowrap h-9 px-1"
        >
          Train
        </Link>
      </div>
    </div>
  )
}

export function GamesHub() {
  const [filter, setFilter] = useState('All')
  const filtered = filter === 'All' ? GAMES : GAMES.filter((g) => g.category === filter)
  
  const trendingGames = GAMES.filter(g => g.trending).slice(0, 6)
  const newGames = GAMES.filter(g => g.isNew).slice(0, 2)

  return (
    <div className="p-6 md:p-8 max-w-[1600px] mx-auto font-grotesk pb-16">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b pb-8" style={{ borderColor: 'var(--glass-border)' }}>
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight font-syne">Games · <span className="text-gradient">String Agents</span></h1>
          <p className="text-sm text-slate-400">Each game has its own contests and ratings. Open a card for rules and pool links.</p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link to="/app/buy" className="neon-btn-ghost text-sm">Buy agent + VPS</Link>
          <Link to="/app/contests" className="neon-btn-primary text-sm">Join next pool</Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap mb-10">
        {['All', ...GAME_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`neon-chip ${filter === cat ? 'neon-chip--active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-12">
        {/* Trending Section */}
        {filter === 'All' && trendingGames.length > 0 && (
          <section>
            <div className="flex justify-between items-end mb-4">
              <h2 className="text-lg font-bold text-white font-syne">Trending environments</h2>
              <Link to="/app/contests?game=gridworld" className="text-xs font-semibold transition-colors hover:opacity-80" style={{ color: 'var(--neon-blue)' }}>
                View pools for GridWorld
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {trendingGames.map(g => <GameCardHub key={`trending-${g.id}`} game={g} />)}
            </div>
          </section>
        )}

        {/* New Releases Section */}
        {filter === 'All' && newGames.length > 0 && (
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-white font-syne">New releases</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {newGames.map(g => <GameCardHub key={`new-${g.id}`} game={g} />)}
            </div>
          </section>
        )}

        {/* All Environments Section */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-white font-syne">All environments</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(g => <GameCardHub key={`all-${g.id}`} game={g} />)}
          </div>
        </section>
      </div>

    </div>
  )
}
