import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../api/client'
import { PaymentModal } from '../components/dashboard/PaymentModal'

const DUMMY_EARNINGS = [
  { game: 'GridWorld', amount: '+245', pct: '32%', fill: 'neon-progress-fill--gold' },
  { game: 'Soccer Twos', amount: '+198', pct: '26%', fill: 'neon-progress-fill--violet' },
  { game: 'Push Block', amount: '+172', pct: '22%', fill: 'neon-progress-fill--blue' },
  { game: 'Food Collector', amount: '+155', pct: '20%', fill: 'neon-progress-fill--green' }
]

export function Wallet() {
  const { user } = useAuth()
  const [balance, setBalance] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)

  const fetchWalletData = () => {
    if (!user) { setLoading(false); return }
    Promise.all([
      apiRequest('/wallet/balance').catch(() => null),
      apiRequest('/wallet/transactions').catch(() => []),
    ]).then(([b, txs]) => {
      setBalance(b?.balance_cents ?? null)
      setTransactions(Array.isArray(txs) ? txs : [])
    }).finally(() => setLoading(false))
  }

  useEffect(() => { fetchWalletData() }, [user])

  const handlePaymentSuccess = async (amount) => {
    try {
      await apiRequest('/wallet/add-funds', { method: 'POST', body: JSON.stringify({ amount }) })
      fetchWalletData()
    } catch (err) { console.error('Failed to add funds', err) }
  }

  return (
    <div className="p-6 md:p-8 max-w-[1200px] mx-auto font-grotesk pb-16">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 tracking-tight font-syne">
            Wallet & <span className="text-gradient">rewards</span>
          </h1>
          <p className="text-sm text-slate-400">
            Your credits and recent activity. {user ? '' : 'Sign in to see live balances.'}
          </p>
        </div>
        <div className="shrink-0">
          <button 
            onClick={() => setIsPaymentModalOpen(true)}
            className="neon-btn-accent text-sm"
          >
            Claim +50,000 credits
          </button>
        </div>
      </div>

      {!user && (
        <p className="text-sm mb-8 hover:underline cursor-pointer" style={{ color: 'var(--neon-blue)' }}>
          Sign in to load your wallet.
        </p>
      )}

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        <div className="neon-card p-6 md:p-8">
          <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--neon-blue)' }}>Spendable</p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-mono font-bold text-white tracking-tight" style={{ textShadow: '0 0 30px rgba(0,212,255,0.2)' }}>
              {loading ? '—' : balance !== null ? balance.toLocaleString() : '—'}
            </span>
          </div>
        </div>

        <div className="neon-card p-6 md:p-8">
          <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--neon-violet)' }}>Staked (Optional)</p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-mono font-bold tracking-tight" style={{ color: 'var(--neon-violet)', textShadow: '0 0 30px rgba(124,58,237,0.2)' }}>0</span>
            <span className="text-2xl font-mono font-bold text-slate-500">credits</span>
          </div>
        </div>
      </div>

      {/* Earnings by Game Section */}
      <div className="neon-card p-6 md:p-8 mb-8">
        <h2 className="text-xl font-bold text-white mb-1 font-syne">Earnings by game · last 7 days</h2>
        <p className="text-sm text-slate-400 mb-8">Rough split by String Agents environment (sample view).</p>

        <div className="space-y-8">
          {DUMMY_EARNINGS.map(item => (
            <div key={item.game} className="pb-6 last:border-0 last:pb-0" style={{ borderBottom: '1px solid var(--glass-border)' }}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-base font-bold text-white font-syne">{item.game}</h3>
                  <p className="text-xs text-slate-500">String Agents · {item.game}</p>
                </div>
                <span className="font-mono font-bold" style={{ color: '#22c55e' }}>{item.amount} credits</span>
              </div>
              
              <div className="flex justify-between items-center text-[11px] font-medium text-slate-500 mb-2">
                <span>Share of weekly net (demo)</span>
                <span>{item.pct}</span>
              </div>
              <div className="neon-progress-track">
                <div className={`neon-progress-fill ${item.fill}`} style={{ width: item.pct }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction History */}
      <div className="neon-card p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-6 font-syne">Recent transactions</h2>
        
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-500">
              {loading ? 'Loading…' : 'No transactions yet. Start the backend to see live data.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex justify-between items-center py-4" style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <div>
                  <p className="text-sm font-semibold text-white">{tx.type}</p>
                  {tx.ref_type && <p className="text-xs text-slate-500 mt-0.5">{tx.ref_type}</p>}
                </div>
                <span className={`font-mono font-bold ${tx.amount_cents >= 0 ? 'text-[#22c55e]' : 'text-white'}`}>
                  {tx.amount_cents >= 0 ? '+' : ''}{tx.amount_cents}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
        onSuccess={handlePaymentSuccess} 
      />
    </div>
  )
}
