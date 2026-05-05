import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../api/client'

const INITIAL_LISTINGS = [
  {
    id: 1,
    tier: 'EPIC',
    tierColor: 'var(--neon-violet)',
    name: 'Nebula-3',
    winRate: '62%',
    margin: '±4',
    iq: '118',
    aggressionWidth: '35%',
    aggressionFill: 'neon-progress-fill--violet',
    price: '1,840',
    rentPrice: '120',
    featured: true,
  },
  {
    id: 2,
    tier: 'RARE',
    tierColor: 'var(--neon-blue)',
    name: 'Ironclad-v2',
    winRate: '54%',
    margin: '±4',
    iq: '102',
    aggressionWidth: '80%',
    aggressionFill: 'neon-progress-fill--pink',
    price: '920',
    rentPrice: '65',
    featured: false,
  },
  {
    id: 3,
    tier: 'LEGENDARY',
    tierColor: 'var(--neon-pink)',
    name: 'Pulse Nine',
    winRate: '58%',
    margin: '±4',
    iq: '126',
    aggressionWidth: '45%',
    aggressionFill: 'neon-progress-fill--pink',
    price: '5,200',
    rentPrice: '310',
    featured: false,
  },
  {
    id: 4,
    tier: 'COMMON',
    tierColor: 'rgba(200,210,230,0.5)',
    name: 'Quartz Drone',
    winRate: '49%',
    margin: '±4',
    iq: '94',
    aggressionWidth: '20%',
    aggressionFill: 'neon-progress-fill--blue',
    price: '210',
    rentPrice: '18',
    featured: false,
  }
]

export function Marketplace() {
  const { user, setUser } = useAuth()
  const [marketplace, setMarketplace] = useState(INITIAL_LISTINGS)
  const filters = ['All games', 'Beginner', 'Under 2k credits', 'Rentable']

  async function handleBuy(agentId, priceVal) {
    if (!user) { alert("Please log in to buy agents."); return }
    let price = typeof priceVal === 'string' ? parseInt(priceVal.replace(/,/g, ''), 10) : priceVal
    try {
      const data = await apiRequest('/api/marketplace/buy', {
        method: 'POST', body: JSON.stringify({ userId: user.id, agentId, price })
      })
      if (!data.success) { alert(data.message || "Purchase failed."); return }
      setUser(prev => {
        if (!prev) return prev
        return { ...prev, credits: data.updatedCredits, balance_cents: data.updatedCredits, agentsOwned: [...(prev.agentsOwned || []), data.newAgent] }
      })
      setMarketplace(prev => prev.filter(agent => agent.id !== agentId))
      alert("Agent purchased successfully!")
    } catch (err) { console.error("Purchase error:", err); alert("Failed to purchase agent.") }
  }

  async function handleRent(agentId, priceVal) {
    if (!user) { alert("Please log in to rent agents."); return }
    let price = typeof priceVal === 'string' ? parseInt(priceVal.replace(/,/g, ''), 10) : priceVal
    try {
      const data = await apiRequest('/api/marketplace/rent', {
        method: 'POST', body: JSON.stringify({ userId: user.id, agentId, price })
      })
      if (!data.success) { alert(data.message || "Rental failed."); return }
      setUser(prev => {
        if (!prev) return prev
        return { ...prev, credits: data.updatedCredits, balance_cents: data.updatedCredits }
      })
      alert("Agent rented successfully!")
    } catch (err) { console.error("Rental error:", err); alert("Failed to rent agent.") }
  }

  return (
    <div className="p-6 md:p-8 max-w-[1600px] mx-auto font-grotesk pb-16">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 tracking-tight font-syne">
            <span className="text-gradient">Resale</span>
          </h1>
          <p className="text-sm text-slate-400">Sample peer listings (demo). New bundles with a training slot are on Buy Agent.</p>
        </div>
        <div className="shrink-0 flex items-center gap-4">
          {user && (
            <div className="neon-card py-2 px-4" style={{ borderColor: 'rgba(0,212,255,0.15)' }}>
              <span className="text-xs uppercase font-bold mr-2" style={{ color: 'var(--neon-blue)' }}>Credits:</span>
              <span className="text-white font-mono font-bold">{user.credits?.toLocaleString()}</span>
            </div>
          )}
          <Link to="/app/buy" className="neon-btn-primary text-sm">Buy Agent + VPS</Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        {filters.map((filter, idx) => (
          <button key={filter} className={`neon-chip ${idx === 0 ? 'neon-chip--active' : ''}`}>
            {filter}
          </button>
        ))}
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {marketplace.map(item => (
          <div 
            key={item.id} 
            className={`neon-card rounded-2xl p-6 md:p-8 flex flex-col justify-between h-full ${
              item.featured ? 'animate-neon-pulse' : ''
            }`}
            style={item.featured ? { borderColor: 'rgba(124,58,237,0.3)', background: 'linear-gradient(135deg, rgba(124,58,237,0.06), rgba(5,5,16,0.5))' } : {}}
          >
            <div>
              {/* Top Row */}
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: item.tierColor }}>
                  {item.tier}
                </span>
                <span className="neon-stat neon-stat--live">Resale</span>
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-6 tracking-tight font-syne">{item.name}</h2>
              
              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm font-medium mb-1" style={{ color: 'var(--neon-blue)' }}>Win rate</p>
                  <p className="text-xl font-bold text-white">
                    {item.winRate} <span className="text-sm text-white font-normal">{item.margin}</span>
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1" style={{ color: 'var(--neon-blue)' }}>IQ score</p>
                  <p className="text-xl font-bold text-white">{item.iq}</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-10">
                <p className="text-sm font-medium mb-2" style={{ color: 'var(--neon-blue)' }}>Aggression</p>
                <div className="neon-progress-track">
                  <div className={`neon-progress-fill ${item.aggressionFill}`} style={{ width: item.aggressionWidth }}></div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex justify-between items-end mt-auto pt-4" style={{ borderTop: '1px solid var(--glass-border)' }}>
              <div>
                <p className="text-xs text-slate-500 mb-0.5">Buy now</p>
                <div className="flex items-baseline gap-1.5 mb-1">
                  <span className="text-2xl font-bold font-mono text-white">{item.price}</span>
                  <span className="text-xs font-bold font-mono text-white">credits</span>
                </div>
                <p className="text-[11px] text-slate-500">Rent from {item.rentPrice} credits / day</p>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <button onClick={() => handleBuy(item.id, item.price)} className="neon-btn-primary text-sm py-1.5 px-5">Buy</button>
                <button onClick={() => handleRent(item.id, item.rentPrice)} className="neon-btn-ghost text-sm py-1.5 px-5">Rent</button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
