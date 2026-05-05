import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const TECH_STACK = [
  {
    title: 'Frontend',
    color: '#00d4ff', // Cyan
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
    techs: ['Next.js / React', 'TypeScript', 'TailwindCSS', 'Three.js (replays)']
  },
  {
    title: 'Backend',
    color: '#7c3aed', // Purple
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    ),
    techs: ['FastAPI (Python)', 'Node.js (gateway)', 'REST + WebSocket', 'Google OAuth']
  },
  {
    title: 'Simulation',
    color: '#ff2d78', // Pink
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    techs: ['Unity ML-Agents', 'Headless builds', 'ONNX Runtime', 'C# simulation logic']
  },
  {
    title: 'Data',
    color: '#10b981', // Emerald
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    techs: ['PostgreSQL', 'Redis (queues)', 'Apache Kafka', 'S3 (replays)']
  },
  {
    title: 'Infrastructure',
    color: '#f59e0b', // Amber
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    ),
    techs: ['Docker', 'Kubernetes', 'GPU nodes (cloud)', 'CI/CD (GitHub Actions)']
  },
  {
    title: 'Payments',
    color: '#ec4899', // Rose
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    ),
    techs: ['Razorpay (INR)', 'Stripe (global)', 'Escrow logic', 'Auto distribution']
  }
]

export default function TechnologyStackSection() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const gridRef = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Header Animation
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )
      
      // Grid Cards Staggered Reveal
      if (gridRef.current) {
        gsap.fromTo(gridRef.current.children,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: gridRef.current, start: 'top 75%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="tech-stack" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden bg-transparent">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 60% 50% at 50% 100%, rgba(0,212,255,0.05) 0%, transparent 60%)'
      }} />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header */}
        <div ref={headerRef} className="text-center mb-20">
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            Technology <span className="text-gradient">Stack</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            The cutting-edge tools powering our high-performance ecosystem
          </p>
        </div>

        {/* 2-Row Grid (6 Cards) */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {TECH_STACK.map((stack) => (
            <div 
              key={stack.title} 
              className="group relative glass rounded-2xl p-8 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl cursor-default"
              style={{ 
                border: '1px solid rgba(255,255,255,0.05)',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0) 100%)'
              }}
            >
              {/* Hover Glow Border Effect */}
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ border: `1px solid ${stack.color}40`, boxShadow: `inset 0 0 30px ${stack.color}10, 0 0 20px ${stack.color}15` }}
              />

              {/* Icon */}
              <div className="mb-6 inline-flex p-4 rounded-xl bg-black/40 border transition-all duration-300 group-hover:scale-110"
                   style={{ borderColor: `${stack.color}30`, color: stack.color, boxShadow: `0 0 15px ${stack.color}20` }}>
                {stack.icon}
              </div>

              {/* Title */}
              <h3 className="font-syne font-bold text-2xl text-white mb-6 group-hover:text-gradient transition-colors">
                {stack.title}
              </h3>

              {/* Tech List */}
              <ul className="space-y-3">
                {stack.techs.map((tech, i) => (
                  <li key={i} className="flex items-center text-slate-400 group-hover:text-slate-300 transition-colors duration-300">
                    <span 
                      className="mr-3 text-[10px]"
                      style={{ color: stack.color }}
                    >
                      ■
                    </span>
                    <span className="font-grotesk">{tech}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
