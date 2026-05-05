import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export function DeploymentSequence({ contest }) {
  const [status, setStatus] = useState('Initializing...')
  
  const steps = [
    'Establishing secure uplink...',
    'Syncing neural models...',
    'Calibrating sector 7-G...',
    'Authorizing deployment...',
    'LIFTOFF'
  ]

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      if (i < steps.length) {
        setStatus(steps[i])
        i++
      } else {
        clearInterval(interval)
      }
    }, 600)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative min-h-[600px] flex items-center justify-center bg-[#05060b] border border-white/5 rounded-sm overflow-hidden">
      {/* Background Grid / Particles Effect */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,242,255,0.15)_0,transparent_70%)]"></div>
        <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
      </div>

      {/* Scanning Line */}
      <motion.div 
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 w-full h-[2px] bg-cyan-400/30 blur-sm z-10"
      />

      <div className="text-center relative z-20">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-16"
        >
          <div className="relative inline-block">
             <div className="absolute -inset-8 bg-cyan-500/10 blur-3xl animate-pulse rounded-full"></div>
             <h2 className="relative text-7xl font-black text-white uppercase tracking-tighter italic">
               Deploying <span className="text-cyan-400">{contest?.game || 'Agent'}</span>
             </h2>
             <div className="flex items-center justify-center gap-4 mt-4">
               <span className="h-[1px] w-12 bg-white/10"></span>
               <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.5em]">Neural Sync Active</span>
               <span className="h-[1px] w-12 bg-white/10"></span>
             </div>
          </div>
        </motion.div>
        
        <div className="flex flex-col items-center gap-10">
          <div className="w-96 h-1 bg-white/5 rounded-full overflow-hidden border border-white/10 relative">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 2.8, ease: "easeInOut" }}
              className="h-full bg-cyan-400 shadow-[0_0_20px_rgba(0,242,255,0.8)]"
            />
          </div>
          
          <div className="h-8">
            <motion.p 
              key={status}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="font-mono text-cyan-400 font-black uppercase tracking-[0.6em] text-xs"
            >
              {status}
            </motion.p>
          </div>
        </div>

        {/* Tactical HUD overlays - Contained */}
        <div className="absolute top-10 left-10 text-left font-mono text-[9px] text-white/20 space-y-3 uppercase tracking-widest hidden md:block">
           <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> SECTOR: 7-G</div>
           <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-green-400"></span> AUTH: VERIFIED</div>
           <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-white/20"></span> PROTOCOL: v4.2</div>
        </div>

        <div className="absolute bottom-10 right-10 text-right font-mono text-[9px] text-white/20 space-y-3 uppercase tracking-widest hidden md:block">
           <div>LATENCY: 12ms</div>
           <div>PACKET_LOSS: 0%</div>
           <div className="text-cyan-400/40">UPLINK_STABLE_ENCRYPTED</div>
        </div>
      </div>
    </div>
  )
}
