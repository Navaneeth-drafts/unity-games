import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader } from '../components/dashboard/PageHeader'
import { GlassCard } from '../components/dashboard/GlassCard'
import { ProgressBar } from '../components/dashboard/ProgressBar'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../api/client'

const TIERS = [
  { 
    sku: 'starter', 
    name: 'Striker Mk.I', 
    price: 9900, 
    color: '#22c55e', 
    vps: 'Train-1 · 2 vCPU · 8 GB RAM', 
    learn: 72, 
    pwr: 58, 
    roi: 54,
    features: ['Basic PPO training', '1 contest slot', '500 training steps/day'], 
    games: ['GridWorld', 'Food Collector', 'Sorter'] 
  },
  { 
    sku: 'pro', 
    name: 'Vanguard Prime', 
    price: 19900, 
    color: '#2d7bff', 
    highlight: true, 
    vps: 'Train-2 · GPU · 16 GB RAM', 
    learn: 88, 
    pwr: 76, 
    roi: 72,
    features: ['PPO + SAC training', '5 contest slots', '5,000 training steps/day'], 
    games: ['Walker', 'Soccer Twos', 'Push Block'] 
  },
  { 
    sku: 'elite', 
    name: 'Apex Singularity', 
    price: 49900, 
    color: '#e8b84a', 
    vps: 'Train-Pro · A100 slice · 64 GB', 
    learn: 96, 
    pwr: 91, 
    roi: 54,
    features: ['All algorithms', 'Unlimited contests', 'Unlimited training'], 
    games: ['Pyramids', 'Match 3', 'Cooperative Push Block'] 
  },
]

export function BuyAgent() {
  const { user, setUser } = useAuth()
  const [buying, setBuying] = useState(null)
  const [name, setName] = useState('My battle agent')
  const [msg, setMsg] = useState(null)
  const [selectedSku, setSelectedSku] = useState(null)

  async function handleBuy(sku) {
    if (!name.trim()) { setMsg('Enter an agent name'); return }
    setBuying(sku)
    setMsg(null)
    try {
      const data = await apiRequest('/agents/buy', { method: 'POST', body: JSON.stringify({ sku, name: name.trim() }) })
      
      if (data.success) {
        // ✅ INSTANT CREDIT AND AGENT UPDATE
        setUser(prev => ({
          ...prev,
          credits: data.updatedCredits,
          balance_cents: data.updatedCredits,
          agentsOwned: [...(prev.agentsOwned || []), data.newAgent]
        }))

        setMsg(`Agent "${name}" (${sku}) purchased!`)
        setName('My battle agent')
      } else {
        setMsg(data.message || 'Purchase failed')
      }
    } catch (err) {
      setMsg(err.message || 'Purchase failed')
    } finally {
      setBuying(null)
    }
  }

  return (
    <div>
      <PageHeader title="Buy Agent" subtitle="Choose a tier and name your AI agent." />

      {!user && (
        <GlassCard style={{ marginBottom: 24 }}>
          <p className="dash-text-muted" style={{ textAlign: 'center', padding: 16 }}>Sign in to buy agents.</p>
        </GlassCard>
      )}

      <div style={{ marginBottom: 24 }}>
        <label className="dash-form-label">
          Agent Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="dash-input" placeholder="e.g. AlphaBot-v2" style={{ maxWidth: 400 }} />
        </label>
      </div>

      {msg && <p style={{ padding: '8px 16px', borderRadius: 12, marginBottom: 16, fontSize: 14, background: msg.includes('purchased') ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: msg.includes('purchased') ? '#22c55e' : '#ef4444', border: `1px solid ${msg.includes('purchased') ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}` }}>{msg}</p>}

      <div className="relative mt-8">
        {/* Background Depth Effect */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_-20%,rgba(45,123,255,0.05),transparent_70%)] opacity-50 pointer-events-none" />

        <motion.div 
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.12
              }
            }
          }}
          className="grid gap-6 lg:grid-cols-3"
        >
          {TIERS.map((tier) => {
            const isSelected = selectedSku === tier.sku
            const isDimmed = selectedSku !== null && !isSelected

            return (
              <motion.div
                key={tier.sku}
                variants={{
                  hidden: { opacity: 0, y: 20, scale: 0.96 },
                  visible: { opacity: 1, y: 0, scale: 1 }
                }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                whileHover={{ 
                  y: -8, 
                  scale: 1.02,
                  transition: { duration: 0.3 }
                }}
                onClick={() => setSelectedSku(isSelected ? null : tier.sku)}
                className={`relative group cursor-pointer transition-all duration-500 ${
                  isDimmed ? 'opacity-60 scale-[0.98]' : 'opacity-100'
                }`}
              >
                <GlassCard
                  style={{
                    display: 'flex', 
                    flexDirection: 'column',
                    padding: 0,
                    overflow: 'hidden',
                    border: isSelected ? `2px solid ${tier.color}` : '1px solid rgba(255,255,255,0.08)',
                    boxShadow: isSelected ? `0 0 40px -10px ${tier.color}66` : '0 10px 40px rgba(0,0,0,0.5)',
                    transition: 'all 0.5s ease',
                    height: '100%'
                  }}
                >
                  {/* Selected Pulse Animation */}
                  {isSelected && (
                    <motion.div 
                      layoutId="pulse"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.1, 0.2, 0.1] }}
                      transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                      style={{ position: 'absolute', inset: 0, background: tier.color, opacity: 0.05, pointerEvents: 'none' }}
                    />
                  )}

                  {tier.highlight && (
                    <div style={{ position: 'absolute', right: 16, top: 16, zIndex: 20, background: '#2d7bff', padding: '4px 12px', borderRadius: 99, fontSize: 10, fontWeight: 900, textTransform: 'uppercase', color: 'white', letterSpacing: '0.1em', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
                      Best pick
                    </div>
                  )}

                  {/* Header */}
                  <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: isSelected ? `${tier.color}15` : 'rgba(255,255,255,0.03)', transition: 'background 0.5s ease' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <span style={{ padding: '2px 10px', borderRadius: 99, border: `1px solid ${tier.color}40`, background: `${tier.color}15`, fontSize: 10, fontWeight: 900, textTransform: 'uppercase', color: tier.color, letterSpacing: '0.05em' }}>
                        Agent + VPS Included
                      </span>
                    </div>
                    <h3 style={{ fontSize: 24, fontWeight: 900, color: 'white', letterSpacing: '-0.02em', margin: 0 }}>{tier.name}</h3>
                    <p style={{ fontSize: 11, color: '#a7b0c8', marginTop: 4, fontWeight: 500 }}>{tier.vps}</p>
                  </div>

                  {/* Content */}
                  <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <ProgressBar value={tier.learn} label="Learning Speed" tone={tier.sku === 'starter' ? 'primary' : tier.sku === 'pro' ? 'secondary' : 'accent'} />
                      <ProgressBar value={tier.pwr} label="Battle Power" tone="success" />
                      <ProgressBar value={tier.roi} label="Contest ROI" tone="accent" />
                    </div>

                    <div>
                      <p style={{ fontSize: 11, fontWeight: 800, color: '#a7b0c8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Best Games</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {tier.games.map((g) => (
                          <span 
                            key={g} 
                            style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)', fontSize: 11, fontWeight: 600, color: 'white' }}
                            className="hover-highlight"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                      <div>
                        <p style={{ fontSize: 9, fontWeight: 900, color: '#a7b0c8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Price</p>
                        <p style={{ fontSize: 28, fontWeight: 900, color: 'white', margin: 0, fontFamily: 'monospace' }}>
                          {tier.price.toLocaleString()} <span style={{ fontSize: 12, color: '#a7b0c8', marginLeft: 4 }}>credits</span>
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => { e.stopPropagation(); handleBuy(tier.sku) }}
                        disabled={buying === tier.sku || !user}
                        style={{ 
                          padding: '12px 20px', 
                          borderRadius: 12, 
                          background: tier.color, 
                          color: 'white', 
                          fontWeight: 800, 
                          fontSize: 13, 
                          border: 'none',
                          boxShadow: `0 8px 24px -8px ${tier.color}88`,
                          cursor: 'pointer',
                          opacity: (buying === tier.sku || !user) ? 0.4 : 1
                        }}
                      >
                        {buying === tier.sku ? 'Buying…' : `Buy now`}
                      </motion.button>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </div>
  )
}
