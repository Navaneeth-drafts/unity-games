import { useRef, useEffect, useState } from 'react'
import { motion, useScroll, useSpring, useTransform, useVelocity, useMotionValueEvent, useMotionTemplate } from 'framer-motion'
import { useInView } from '../../hooks/useInView'
import { gsap } from 'gsap'

gsap.registerPlugin(ScrollTrigger)

function AnimatedStat({ value, suffix = '' }) {
  const [count, setCount] = useState(0)
  const { ref: inViewRef, inView } = useInView({ threshold: 0.1 })
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (inView && !hasAnimated.current) {
      hasAnimated.current = true
      const obj = { val: 0 }
      gsap.to(obj, {
        val: value,
        duration: 2,
        ease: 'power3.out',
        onUpdate: () => setCount(Math.round(obj.val))
      })
    }
  }, [inView, value])

  return <span ref={inViewRef}>{count}{suffix}</span>
}

const AGENTS = [
  { 
    badge: 'BEST SELLER', badgeColor: '#ff2d78', 
    name: 'AlphaRoller v3', game: '3DBall', 
    winRate: 78, rank: 1, price: 499
  },
  { 
    badge: 'POPULAR', badgeColor: '#00d4ff', 
    name: 'PushMaster Elite', game: 'PushBlock', 
    winRate: 65, rank: 4, price: 299
  },
  { 
    badge: 'RISING', badgeColor: '#7c3aed', 
    name: 'CrawlerX Pro', game: 'Crawler', 
    winRate: 59, rank: 8, price: 199
  }
]

const FEATURES = [
  { title: 'Performance Valuation', desc: 'Prices scale with live win-rates', icon: '📈' },
  { title: 'Ratings & Reviews', desc: 'Community validated agent logic', icon: '⭐' },
  { title: 'Creator Royalties', desc: 'Earn 10% on all secondary sales', icon: '💰' },
  { title: 'Validated Models Only', desc: 'No broken ONNX files permitted', icon: '🛡️' }
]

export default function MarketplaceSection() {
  const containerRef = useRef(null)
  
  // 1. USE SMOOTH SCROLL ENGINE & MAP SCROLL TO PROGRESS
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  })

  // 4. ADD SNAP SYSTEM
  const [activeIndex, setActiveIndex] = useState(0)

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    // Divide scroll into steps based on number of cards
    const index = Math.round(latest * (AGENTS.length - 1))
    if (index !== activeIndex) {
      setActiveIndex(index)
    }
  })

  // 3. APPLY INTERPOLATION (DAMPING) & 6. ADD TRANSITION SMOOTHING
  // stiffness: low, damping: medium for cinematic delay
  const springIndex = useSpring(activeIndex, { stiffness: 40, damping: 15, mass: 1 })
  
  // OPTIONAL: Subtle motion blur based on velocity
  const indexVelocity = useVelocity(springIndex)
  const blurValue = useTransform(indexVelocity, [-2, 0, 2], [8, 0, 8])
  const blurFilter = useMotionTemplate`blur(${blurValue}px)`

  // OPTIONAL: Parallax background
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])

  return (
    <section id="marketplace" ref={containerRef} className="relative h-[300vh] bg-transparent">
      {/* Dynamic Shine Animation Styles */}
      <style>{`
        @keyframes shine {
          0% { left: -100% }
          20% { left: 200% }
          100% { left: 200% }
        }
        .shine-sweep {
          position: absolute;
          top: 0; left: -100%; width: 50%; height: 100%;
          background: linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent);
          transform: skewX(-20deg);
          animation: shine 5s infinite;
          pointer-events: none;
        }
      `}</style>

      {/* Sticky Viewport */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-center overflow-hidden pt-20 pb-10">
        
        {/* Parallax Background */}
        <motion.div 
          className="absolute inset-0 pointer-events-none"
          style={{ 
            y: bgY,
            background: 'radial-gradient(ellipse 60% 50% at 50% 20%, rgba(124,58,237,0.06) 0%, transparent 70%)' 
          }}
        />

        <div className="w-full mx-auto flex flex-col justify-between h-full relative z-10">
          
          {/* Header */}
          <div className="text-center px-4 shrink-0">
            <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
              Top Ranked <span className="text-gradient">AI Agents</span>
            </h2>
            <p className="font-grotesk text-slate-400 text-lg">
              Buy, sell, and discover top-performing models
            </p>
          </div>

          {/* 5. CONTROL HORIZONTAL MOVEMENT */}
          <div className="relative flex-1 w-full overflow-hidden flex items-center justify-center my-8">
            <motion.div 
              className="absolute flex items-center"
              style={{ 
                left: "50%",
                // Shifts by exact width of one item wrapper to snap perfectly
                x: useTransform(springIndex, val => `calc(-50% - ${val} * min(85vw, 400px))`),
                filter: blurFilter
              }}
            >
              {AGENTS.map((agent, i) => {
                // Calculate distance from active for scale/opacity parallax
                const distance = useTransform(springIndex, (val) => Math.abs(val - i))
                const scale = useTransform(distance, [0, 1, 2], [1, 0.85, 0.75])
                const opacity = useTransform(distance, [0, 1, 2], [1, 0.3, 0.1])
                
                return (
                  <div key={agent.name} className="w-[85vw] sm:w-[400px] flex-shrink-0 flex justify-center px-3">
                    <motion.div 
                      style={{ scale, opacity }}
                      className="glass rounded-3xl p-8 relative overflow-hidden w-full transition-all duration-300 hover:border-white/20 hover:bg-white/10"
                      border="1px solid rgba(255,255,255,0.08)"
                    >
                      {/* Shine Sweep */}
                      <div className="shine-sweep z-10" />

                      {/* Hover Glow Border Effect */}
                      <div 
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-3xl"
                        style={{ border: `1px solid ${agent.badgeColor}`, boxShadow: `inset 0 0 40px ${agent.badgeColor}20` }}
                      />

                      {/* Tag Badge */}
                      <div 
                        className="inline-flex items-center px-4 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-widest mb-8 border"
                        style={{ 
                          color: agent.badgeColor, 
                          borderColor: `${agent.badgeColor}40`,
                          background: `${agent.badgeColor}10` 
                        }}
                      >
                        {agent.badge}
                      </div>

                      {/* Robot Icon & Name */}
                      <div className="flex items-center gap-5 mb-10">
                        <div 
                          className="w-16 h-16 rounded-2xl flex items-center justify-center bg-black/40 border transition-all duration-300"
                          style={{ borderColor: `${agent.badgeColor}50`, color: agent.badgeColor, boxShadow: `0 0 20px ${agent.badgeColor}30` }}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
                            <rect x="3" y="11" width="18" height="10" rx="2" />
                            <circle cx="12" cy="5" r="2" />
                            <path d="M12 7v4" />
                            <line x1="8" y1="16" x2="8" y2="16" strokeWidth="3" strokeLinecap="round" />
                            <line x1="16" y1="16" x2="16" y2="16" strokeWidth="3" strokeLinecap="round" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-syne font-bold text-2xl text-white tracking-wide">{agent.name}</h3>
                          <p className="font-grotesk text-sm text-slate-400 mt-1">{agent.game}</p>
                        </div>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-4 mb-10">
                        <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                          <p className="font-mono text-[11px] text-slate-500 uppercase tracking-widest mb-2">Win Rate</p>
                          <p className="font-syne font-bold text-white text-2xl">
                            <AnimatedStat value={agent.winRate} suffix="%" />
                          </p>
                        </div>
                        <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                          <p className="font-mono text-[11px] text-slate-500 uppercase tracking-widest mb-2">Global Rank</p>
                          <p className="font-syne font-bold text-white text-2xl">
                            #<AnimatedStat value={agent.rank} />
                          </p>
                        </div>
                      </div>

                      {/* CTA Button */}
                      <button 
                        className="w-full py-4 rounded-xl font-syne font-bold text-white transition-all duration-300 relative overflow-hidden group/btn text-lg"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                      >
                        <div className="absolute inset-0 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300" 
                             style={{ background: `linear-gradient(90deg, ${agent.badgeColor}80, ${agent.badgeColor})` }} />
                        <span className="relative z-10 flex items-center justify-center gap-2">
                          Buy <span className="font-mono tracking-wider ml-1">₹{agent.price}</span>
                        </span>
                      </button>
                    </motion.div>
                  </div>
                )
              })}
            </motion.div>
          </div>

          {/* Bottom: 4 Feature Blocks */}
          <div className="px-4 md:px-8 lg:px-16 shrink-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-white/5 pt-8 max-w-7xl mx-auto w-full">
              {FEATURES.map((feat) => (
                <div key={feat.title} className="glass p-5 rounded-2xl flex items-center gap-4 hover:bg-white/5 transition-colors border border-transparent hover:border-violet-500/30 group cursor-pointer">
                  <div className="text-2xl group-hover:scale-110 transition-transform">{feat.icon}</div>
                  <div>
                    <h4 className="font-syne font-bold text-white text-[15px] mb-1">{feat.title}</h4>
                    <p className="font-grotesk text-xs text-slate-400">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
