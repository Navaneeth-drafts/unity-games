import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const ENVIRONMENTS = [
  {
    name: 'GridWorld',
    tag: 'Pathfinding',
    desc: 'Agents navigate complex mazes, optimizing routes and avoiding dynamic obstacles to reach their targets.',
    color: '#00d4ff',
    accent: '#0ea5e9',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18" />
        <path d="M3 15h18" />
        <path d="M9 3v18" />
        <path d="M15 3v18" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    ),
    stats: { complexity: 'Medium', type: 'Navigation', agents: 'Single/Multi' }
  },
  {
    name: 'Soccer',
    tag: 'Sports',
    desc: 'High-speed team matches where agents must collaborate, pass, defend, and score in a physics-driven arena.',
    color: '#f59e0b',
    accent: '#d97706',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 12l3.5-2" />
        <path d="M12 12l-3.5-2" />
        <path d="M12 12v4" />
        <path d="M8.5 10l-3.5 1" />
        <path d="M15.5 10l3.5 1" />
        <path d="M12 16l-2.5 3.5" />
        <path d="M12 16l2.5 3.5" />
      </svg>
    ),
    stats: { complexity: 'High', type: 'Co-op/Versus', agents: 'Multi-Agent' }
  },
  {
    name: 'Crawler',
    tag: 'Locomotion',
    desc: 'Complex joint control challenge. Agents must learn to coordinate multiple limbs to move efficiently and maintain balance.',
    color: '#10b981',
    accent: '#059669',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 9V4" />
        <path d="M12 15v5" />
        <path d="M9 12H4" />
        <path d="M15 12h5" />
        <path d="M9.8 9.8L6.5 6.5" />
        <path d="M14.2 14.2l3.3 3.3" />
        <path d="M9.8 14.2l-3.3 3.3" />
        <path d="M14.2 9.8l3.3-3.3" />
      </svg>
    ),
    stats: { complexity: 'Very High', type: 'Physics/Control', agents: 'Single' }
  },
  {
    name: 'PushBlock',
    tag: 'Strategy',
    desc: 'Agents must maneuver blocks to specific goals, requiring spatial awareness and strategic positioning around barriers.',
    color: '#7c3aed',
    accent: '#6d28d9',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
        <path d="M10 7h4a2 2 0 0 1 2 2v1" />
        <polygon points="16 10 12 10 14 14 16 10" fill="currentColor" />
      </svg>
    ),
    stats: { complexity: 'Medium', type: 'Manipulation', agents: 'Single' }
  }
]

export default function GameEnvironmentsSection() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const gridRef = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )
      
      if (gridRef.current) {
        gsap.fromTo(gridRef.current.children,
          { opacity: 0, y: 50, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, stagger: 0.18, duration: 0.9, ease: 'back.out(1.4)', scrollTrigger: { trigger: gridRef.current, start: 'top 78%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="game-environments" ref={sectionRef} className="relative py-28 px-4 md:px-8 lg:px-16 overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 80% 50% at 50% 40%, rgba(124,58,237,0.06) 0%, transparent 60%)',
      }} />

      {/* Grid pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-25" style={{
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, transparent 70%)',
        WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, transparent 70%)'
      }} />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header */}
        <div ref={headerRef} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00d4ff]/30 bg-[#00d4ff]/5 mb-5">
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#00d4ff]">🎮 Game Environments</span>
          </div>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            The <span className="text-gradient">Battlegrounds</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            Diverse physics-based arenas designed to test different dimensions of artificial intelligence.
          </p>
        </div>

        {/* Environments Grid */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {ENVIRONMENTS.map((env, idx) => (
            <div 
              key={idx} 
              className="group relative rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:scale-[1.01] flex flex-col justify-between"
              style={{
                background: `linear-gradient(145deg, ${env.color}12 0%, rgba(5,5,16,0.95) 50%, ${env.color}08 100%)`,
                border: `1px solid ${env.color}25`,
                boxShadow: `0 4px 30px ${env.color}08, inset 0 1px 0 ${env.color}15`,
                minHeight: '340px',
              }}
            >
              {/* Top color accent line */}
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, transparent, ${env.color}, transparent)`, opacity: 0.6 }}
              />

              {/* Large background glow orb */}
              <div 
                className="absolute -right-16 -top-16 w-72 h-72 rounded-full opacity-[0.07] group-hover:opacity-[0.18] transition-opacity duration-700 pointer-events-none blur-3xl"
                style={{ background: env.color }}
              />

              {/* Bottom corner glow */}
              <div 
                className="absolute -left-10 -bottom-10 w-48 h-48 rounded-full opacity-0 group-hover:opacity-[0.12] transition-opacity duration-700 pointer-events-none blur-3xl"
                style={{ background: env.color }}
              />

              {/* Hover border upgrade */}
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-3xl"
                style={{
                  border: `1px solid ${env.color}60`,
                  boxShadow: `inset 0 0 30px ${env.color}10, 0 0 40px ${env.color}12`,
                }}
              />

              {/* Content */}
              <div className="relative z-10 p-8 pb-0">
                <div className="flex justify-between items-start mb-6">
                  {/* Icon container */}
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-3"
                    style={{ 
                      background: `${env.color}15`,
                      border: `1px solid ${env.color}30`,
                      color: env.color,
                      boxShadow: `0 0 24px ${env.color}20`,
                    }}
                  >
                    {env.icon}
                  </div>

                  {/* Tag pill */}
                  <span
                    className="font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full font-semibold"
                    style={{
                      color: env.color,
                      border: `1px solid ${env.color}35`,
                      background: `${env.color}12`,
                      boxShadow: `0 0 12px ${env.color}10`,
                    }}
                  >
                    {env.tag}
                  </span>
                </div>

                {/* Name */}
                <h3
                  className="font-syne font-extrabold text-3xl mb-3 transition-all duration-300"
                  style={{
                    background: `linear-gradient(135deg, #ffffff 40%, ${env.color})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {env.name}
                </h3>
                
                {/* Description */}
                <p className="font-grotesk text-slate-300/80 leading-relaxed text-[15px] pr-4">
                  {env.desc}
                </p>
              </div>

              {/* Stats Footer */}
              <div className="relative z-10 grid grid-cols-3 gap-4 p-8 pt-6 mt-4" style={{ borderTop: `1px solid ${env.color}12` }}>
                {Object.entries(env.stats).map(([key, value]) => (
                  <div key={key}>
                    <p className="font-mono text-[9px] tracking-widest uppercase mb-1.5" style={{ color: `${env.color}90` }}>
                      {key}
                    </p>
                    <p className="font-syne font-bold text-white text-sm">{value}</p>
                  </div>
                ))}
              </div>

              {/* Bottom accent line */}
              <div
                className="absolute bottom-0 left-[20%] right-[20%] h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `linear-gradient(90deg, transparent, ${env.color}60, transparent)` }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
