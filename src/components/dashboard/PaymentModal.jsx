import { useState } from 'react'

const PRESET_AMOUNTS = [100, 500, 1000]

export function PaymentModal({ isOpen, onClose, onSuccess }) {
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleProcessPayment = async () => {
    const val = parseInt(amount, 10)
    if (!val || val <= 0) return

    setLoading(true)
    try {
      // Simulate payment gateway delay
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Call our backend to add the funds (assuming 1 INR = 100 credits for example, but we'll just add exactly the amount of credits for now, or maybe amount * 100)
      // The requirement says amount is ₹100 / ₹500 / ₹1000. Let's add amount * 100 credits to the wallet
      const creditsToAdd = val * 100
      
      await onSuccess(creditsToAdd)
      onClose()
      setAmount('')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md p-6 border rounded-2xl glass" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white font-syne">Add Credits</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <p className="mb-6 text-sm text-gray-400">Select amount to add to your wallet. (1 INR = 100 Credits)</p>

        <div className="grid grid-cols-3 gap-3 mb-4">
          {PRESET_AMOUNTS.map(preset => (
            <button
              key={preset}
              onClick={() => setAmount(preset.toString())}
              className={`py-3 px-4 rounded-xl font-mono text-sm font-bold border transition-colors ${
                amount === preset.toString() 
                  ? 'bg-violet-600/20 border-violet-500 text-violet-400' 
                  : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
              }`}
            >
              ₹{preset}
            </button>
          ))}
        </div>

        <div className="mb-6 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-mono">₹</span>
          <input
            type="number"
            placeholder="Custom amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full py-3 pl-8 pr-4 text-white bg-black/50 border rounded-xl font-mono focus:outline-none focus:border-violet-500 transition-colors"
            style={{ borderColor: 'rgba(255,255,255,0.1)' }}
          />
        </div>

        <div className="flex flex-col gap-3 mb-6">
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12V7H5a2 2 0 012-2h14v4" /><path d="M3 5v14a2 2 0 002 2h16v-5" /><path d="M18 12h.01" /></svg>
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-white">Razorpay</div>
                <div className="text-xs text-gray-400">UPI, Cards, Netbanking (India)</div>
              </div>
            </div>
            <div className="w-4 h-4 rounded-full border-2 border-violet-500 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 opacity-50 cursor-not-allowed">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-white">Stripe</div>
                <div className="text-xs text-gray-400">Cards (Global)</div>
              </div>
            </div>
            <div className="text-xs font-semibold text-gray-400">Coming Soon</div>
          </div>
        </div>

        <button
          onClick={handleProcessPayment}
          disabled={!amount || parseInt(amount, 10) <= 0 || loading}
          className="w-full py-4 text-sm font-bold text-white transition-all rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-syne"
          style={{ 
            background: 'linear-gradient(135deg, #7c3aed, #00d4ff)',
            boxShadow: '0 0 20px rgba(124,58,237,0.4)'
          }}
        >
          {loading ? 'Processing...' : `Pay ₹${amount || '0'}`}
        </button>
      </div>
    </div>
  )
}
