import { PageHeader } from '../components/dashboard/PageHeader'
import { GlassCard } from '../components/dashboard/GlassCard'
import { useAuth } from '../context/AuthContext'

export function MyAgents() {
  const { user, loading } = useAuth()
  
  // ✅ DATA SOURCE: ALWAYS READ FROM GLOBAL USER STATE
  const agents = user?.agentsOwned || []

  const tierColors = { starter: '#22c55e', pro: '#00d4ff', elite: '#e8b84a' }

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto font-grotesk pb-16">
      <PageHeader title="My Agents" subtitle="Manage your trained AI agents." />

      {loading ? (
        <p className="dash-text-muted mt-10">Loading agents…</p>
      ) : !user ? (
        <GlassCard className="mt-10">
          <p className="text-[#a7b0c8] text-center py-10 font-medium">Sign in to see your agents.</p>
        </GlassCard>
      ) : agents.length === 0 ? (
        <GlassCard className="mt-10">
          <p className="text-[#a7b0c8] text-center py-10 font-medium">No agents yet. Buy one in the Marketplace to get started.</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {agents.map((a) => (
            <GlassCard key={a.id} className="p-6 border-[#1a233a] hover:border-[#2d7bff]/40 transition-all group">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1 group-hover:text-[#2d7bff] transition-colors">{a.name}</h3>
                  <p className="text-[10px] text-[#a7b0c8] font-mono uppercase tracking-widest">ID: {a.id}</p>
                </div>
                <span 
                  className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" 
                  style={{ 
                    background: `${tierColors[a.sku_tier] || '#2d7bff'}20`, 
                    color: tierColors[a.sku_tier] || '#2d7bff',
                    border: `1px solid ${tierColors[a.sku_tier] || '#2d7bff'}40`
                  }}
                >
                  {a.sku_tier}
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#05060a] border border-[#1a233a] rounded-xl p-3 text-center">
                  <p className="text-[10px] text-[#a7b0c8] font-bold mb-1 uppercase tracking-tighter">ELO</p>
                  <p className="text-white font-mono font-bold">{a.elo}</p>
                </div>
                <div className="bg-[#05060a] border border-[#1a233a] rounded-xl p-3 text-center">
                  <p className="text-[10px] text-[#a7b0c8] font-bold mb-1 uppercase tracking-tighter">MMR</p>
                  <p className="text-white font-mono font-bold">{a.mmr?.toFixed(0)}</p>
                </div>
                <div className="bg-[#05060a] border border-[#1a233a] rounded-xl p-3 text-center">
                  <p className="text-[10px] text-[#a7b0c8] font-bold mb-1 uppercase tracking-tighter">Level</p>
                  <p className="text-white font-mono font-bold">{a.training_level}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
