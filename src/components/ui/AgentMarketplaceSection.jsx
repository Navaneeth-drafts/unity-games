import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const AGENTS = [
  {
    name: 'AlphaRoller v3',
    game: '3DBall Arena',
    winRate: 78,
    rank: 1,
    price: 499,
    matches: 312,
    tag: null,
    tagColor: null,
    color: '#00d4ff',
    trend: '+4.2%',
    trendUp: true
  },
  {
    name: 'NovaMind Pro',
    game: '3DBall Arena',
    winRate: 71,
    rank: 3,
    price: 399,
    matches: 289,
    tag: null,
    tagColor: null,
    color: '#7c3aed',
    trend: '+6.8%',
    trendUp: true
  },
  {
    name: 'PushMaster Elite',
    game: 'PushBlock',
    winRate: 65,
    rank: 4,
    price: 299,
    matches: 241,
    tag: null,
    tagColor: null,
    color: '#ff2d78',
    trend: '+2.1%',
    trendUp: true
  },
  {
    name: 'CrawlerX Pro',
    game: 'Crawler',
    winRate: 59,
    rank: 8,
    price: 199,
    matches: 198,
    tag: null,
    tagColor: null,
    color: '#10b981',
    trend: '-0.5%',
    trendUp: false
  },
  {
    name: 'GridRunner AI',
    game: 'PushBlock',
    winRate: 55,
    rank: 11,
    price: 149,
    matches: 176,
    tag: null,
    tagColor: null,
    color: '#a855f7',
    trend: '+1.3%',
    trendUp: true
  },
  {
    name: 'SteelCrawler v2',
    game: 'Crawler',
    winRate: 62,
    rank: 6,
    price: 249,
    matches: 209,
    tag: null,
    tagColor: null,
    color: '#f59e0b',
    trend: '+3.7%',
    trendUp: true
  }
]

/* ── Win Rate Ring ────────────────────────────────────────────── */
function WinRateRing({ rate, color }) {
  const circumference = 2 * Math.PI * 28
  const dash = (rate / 100) * circumference

  return (
    <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
      <svg className="absolute inset-0 -rotate-90" width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="5" />
        <circle
          cx="40" cy="40" r="28" fill="none"
          stroke={color} strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          style={{ filter: `drop-shadow(0 0 10px ${color})` }}
        />
      </svg>
      <div className="text-center relative z-10">
        <p className="font-syne font-bold text-white text-sm leading-none">{rate}%</p>
        <p className="font-mono text-[8px] text-white/70 mt-0.5 uppercase tracking-tighter">WIN</p>
      </div>
    </div>
  )
}

/* ── Agent Card ───────────────────────────────────────────────── */
function AgentCard({ agent }) {
  const [bought, setBought] = useState(false)
  const [viewing, setViewing] = useState(false)

  return (
    <div
      className="group relative rounded-2xl p-6 flex flex-col gap-5 overflow-hidden transition-all duration-500 hover:-translate-y-2 cursor-default border border-white/20 backdrop-blur-xl"
      style={{ 
        boxShadow: `0 20px 50px rgba(0,0,0,0.8), 0 0 30px ${agent.color}20`,
        background: `radial-gradient(circle at top right, ${agent.color}55, rgba(30, 30, 50, 0.95))`
      }}
    >
      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
        style={{ border: `1px solid ${agent.color}35`, boxShadow: `0 0 30px ${agent.color}12, inset 0 0 20px ${agent.color}06` }}
      />

      {/* Shine sweep */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none overflow-hidden rounded-2xl">
        <div className="absolute top-0 left-[-100%] w-1/2 h-full group-hover:left-[200%] transition-all duration-700 ease-in-out"
             style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.04), transparent)', transform: 'skewX(-20deg)' }} />
      </div>

      {/* Top: Tag + game */}
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="font-mono text-[10px] tracking-widest uppercase text-white/60 mb-1 font-bold">{agent.game}</p>
          {agent.tag && (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase tracking-widest border"
              style={{ color: agent.tagColor, borderColor: `${agent.tagColor}40`, background: `${agent.tagColor}12` }}
            >
              {agent.tag === 'Best Performer' ? '🏆' : '🔥'} {agent.tag}
            </span>
          )}
        </div>
        {/* Trend badge */}
        <span
          className="font-mono text-[11px] font-bold px-2 py-1 rounded-lg"
          style={{
            color: agent.trendUp ? '#10b981' : '#ff2d78',
            background: agent.trendUp ? 'rgba(16,185,129,0.1)' : 'rgba(255,45,120,0.1)'
          }}
        >
          {agent.trend}
        </span>
      </div>

      {/* Middle: avatar + name */}
      <div className="flex items-center gap-4 relative z-10">
        {/* Robot icon */}
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center bg-black/50 border flex-shrink-0 transition-all duration-300 group-hover:scale-110"
          style={{ borderColor: `${agent.color}40`, color: agent.color, boxShadow: `0 0 15px ${agent.color}25` }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <circle cx="12" cy="5" r="2" />
            <path d="M12 7v4" />
            <line x1="8" y1="16" x2="8" y2="16" strokeWidth="3" strokeLinecap="round" />
            <line x1="16" y1="16" x2="16" y2="16" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <h3 className="font-syne font-bold text-2xl text-white tracking-tight">{agent.name}</h3>
          <p className="font-mono text-[11px] text-white/60 font-medium">{agent.matches} matches played</p>
        </div>
      </div>

      {/* Stats row: win ring + rank */}
      <div className="flex items-center justify-between relative z-10 py-1">
        <WinRateRing rate={agent.winRate} color={agent.color} />

        <div className="flex gap-6">
          <div className="text-center">
            <p className="font-mono text-[9px] tracking-widest uppercase text-white/50 mb-1 font-bold">Global Rank</p>
            <p className="font-syne font-bold text-2xl text-white">#{agent.rank}</p>
          </div>
          <div className="text-center">
            <p className="font-mono text-[9px] tracking-widest uppercase text-white/50 mb-1 font-bold">Price</p>
            <p className="font-syne font-bold text-3xl" style={{ color: agent.color, textShadow: `0 0 20px ${agent.color}40` }}>₹{agent.price}</p>
          </div>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="flex gap-3 relative z-10">
        <button
          onClick={() => setBought(b => !b)}
          className="flex-1 py-3 rounded-xl font-syne font-bold text-sm transition-all duration-300 relative overflow-hidden"
          style={{
            background: bought ? 'rgba(255,255,255,0.05)' : agent.color,
            border: `1px solid ${agent.color}`,
            color: bought ? agent.color : '#000',
            boxShadow: bought ? 'none' : `0 0 18px ${agent.color}40`
          }}
        >
          {bought ? '✓ Purchased' : `Buy ₹${agent.price}`}
        </button>

        <button
          onClick={() => setViewing(v => !v)}
          className="px-4 py-3 rounded-xl font-syne font-bold text-sm transition-all duration-300 border"
          style={{
            background: viewing ? `${agent.color}15` : 'transparent',
            borderColor: `${agent.color}30`,
            color: viewing ? agent.color : 'rgba(148,163,184,0.8)'
          }}
        >
          {viewing ? 'Hide' : 'Stats'}
        </button>
      </div>

      {/* Expanded stats panel */}
      {viewing && (
        <div
          className="relative z-10 rounded-xl p-4 grid grid-cols-2 gap-3 text-sm border"
          style={{ background: `${agent.color}08`, borderColor: `${agent.color}20` }}
        >
          {[
            { label: 'Avg Score', val: `${(agent.winRate * 1.2).toFixed(1)}` },
            { label: 'Best Streak', val: `${Math.floor(agent.winRate / 10) + 3}W` },
            { label: 'Avg Reward', val: `₹${Math.floor(agent.price * 0.4)}` },
            { label: 'ELO Rating', val: `${1500 + agent.winRate * 8}` },
          ].map(s => (
            <div key={s.label}>
              <p className="font-mono text-[9px] uppercase tracking-widest text-slate-300 mb-0.5">{s.label}</p>
              <p className="font-syne font-bold text-white">{s.val}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import { motion, useScroll, useTransform } from 'framer-motion'

/* ── Main Section ─────────────────────────────────────────────── */
export default function AgentMarketplaceSection() {
  const sectionRef = useRef(null)

  // Track scroll progress of this section
  // It's tall (e.g. 400vh), so scrollYProgress goes from 0 to 1 as we scroll past it
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"]
  })

  // We no longer need a global track xOffset, we will calculate x per card

  return (
    <section ref={sectionRef} id="agent-marketplace" className="relative" style={{ height: `${AGENTS.length * 80}vh` }}>
      
      {/* Sticky container that locks to the screen */}
      <div className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-center perspective-[1200px]">
        
        {/* Dark overlay removed to show 3D background */}

        {/* Fixed Header */}
        <div className="absolute top-20 left-0 w-full text-center z-20 pointer-events-none px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#7c3aed]/30 bg-[#7c3aed]/5 mb-5 pointer-events-auto">
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#7c3aed]">🛒 Agent Marketplace</span>
          </div>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-6">
            Buy Top-Ranked <span className="text-gradient">AI Agents</span>
          </h2>
          
          {/* Filters removed as requested */}
        </div>

        {/* 3D Depth Stack Track */}
        <div className="absolute inset-0 pointer-events-none" style={{ perspective: "1200px" }}>
          {AGENTS.map((agent, i) => {
            // Create a global input range from 0 to 1 with a point for each card
            const range = AGENTS.map((_, idx) => idx / (AGENTS.length - 1))
            
            // Calculate active vs inactive states globally to keep inputs purely between [0, 1]
            const scaleOut = AGENTS.map((_, idx) => (idx === i ? 1.1 : 0.75))
            const opacityOut = AGENTS.map((_, idx) => (idx === i ? 1 : 0.85))
            const zOut = AGENTS.map((_, idx) => (idx === i ? 50 : -400))
            const rotateOut = AGENTS.map((_, idx) => {
              if (idx === i) return 0
              if (idx < i) return -25 // Passed
              return 25 // Upcoming
            })
            // Symmetrical horizontal positioning relative to center
            const xOut = AGENTS.map((_, idx) => {
              return `${(idx - i) * 25}vw` 
            })

            const brightnessOut = AGENTS.map((_, idx) => 2.5)
            const shadowOut = AGENTS.map((_, idx) => (idx === i ? `0 0 100px ${agent.color}80` : `0 0 40px rgba(0,0,0,0.6)`))

            const scale = useTransform(scrollYProgress, range, scaleOut)
            const opacity = useTransform(scrollYProgress, range, opacityOut)
            const rotateY = useTransform(scrollYProgress, range, rotateOut)
            const z = useTransform(scrollYProgress, range, zOut)
            const x = useTransform(scrollYProgress, range, xOut)
            const brightness = useTransform(scrollYProgress, range, brightnessOut)
            const shadow = useTransform(scrollYProgress, range, shadowOut)

            return (
              <motion.div 
                key={agent.name}
                className="absolute top-1/2 left-1/2 w-full max-w-[340px] sm:max-w-md px-4 pointer-events-auto"
                style={{
                  x: "-50%", // Base centering
                  y: "-50%", // Base centering
                  marginLeft: x, // Add our dynamic vw offset
                  scale,
                  opacity,
                  rotateY,
                  z,
                  filter: useTransform(brightness, v => `brightness(${v}) saturate(1.8) contrast(1.15)`),
                  boxShadow: shadow,
                  transformOrigin: 'center center',
                  transformStyle: "preserve-3d"
                }}
              >
                <AgentCard agent={agent} />
              </motion.div>
            )
          })}
        </div>

        {/* Scroll indicator removed */}

      </div>
    </section>
  )
}
