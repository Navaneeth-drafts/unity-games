import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const CARDS = [
  {
    title: 'Deterministic Simulation',
    bullets: ['Fixed seeds ensure identical outcomes', 'Fully replayable & verifiable'],
    color: '#00d4ff',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    )
  },
  {
    title: 'Model Locking',
    bullets: ['ONNX hash frozen after registration', 'No edits allowed post-entry'],
    color: '#7c3aed',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    )
  },
  {
    title: 'ONNX Signature Validation',
    bullets: ['Structure verified before upload', 'Reject invalid or unsafe models'],
    color: '#ff2d78',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    )
  },
  {
    title: 'Sandboxed Execution',
    bullets: ['No network access in containers', 'Full isolation enforced'],
    color: '#10b981',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    )
  },
  {
    title: 'Full Replay Verification',
    bullets: ['Every step logged', 'Matches can be replayed exactly'],
    color: '#f59e0b',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <polygon points="5 3 19 12 5 21 5 3" />
      </svg>
    )
  },
  {
    title: 'Skill-Based Matching (ELO)',
    bullets: ['Fair matchmaking by skill level', 'Prevents mismatched competitions'],
    color: '#00d4ff',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    )
  }
]

export default function FairnessSection() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const gridRef    = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )

      if (gridRef.current) {
        gsap.fromTo(gridRef.current.children,
          { opacity: 0, y: 40, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, stagger: 0.1, duration: 0.8, ease: 'back.out(1.2)',
            scrollTrigger: { trigger: gridRef.current, start: 'top 78%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="fairness" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden">

      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(16,185,129,0.05) 0%, transparent 65%)'
      }} />

      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header */}
        <div ref={headerRef} className="text-center mb-20">
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            Fairness & <span className="text-gradient">Anti-Cheat</span> Mechanisms
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            Every match is provably fair, tamper-proof, and fully auditable
          </p>
        </div>

        {/* 2-Column Grid */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CARDS.map((card) => (
            <div
              key={card.title}
              className="group relative glass rounded-2xl p-7 flex items-start gap-6 overflow-hidden transition-all duration-300 hover:-translate-y-1 cursor-default"
              style={{ border: '1px solid rgba(255,255,255,0.05)' }}
            >
              {/* Hover Glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ border: `1px solid ${card.color}30`, boxShadow: `inset 0 0 25px ${card.color}08, 0 0 20px ${card.color}10` }}
              />

              {/* Left Highlight Strip */}
              <div
                className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl transition-all duration-300 group-hover:w-[5px]"
                style={{ background: card.color, boxShadow: `0 0 10px ${card.color}` }}
              />

              {/* Icon Box */}
              <div
                className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center bg-black/40 border transition-all duration-300 group-hover:scale-110"
                style={{
                  borderColor: `${card.color}40`,
                  color: card.color,
                  boxShadow: `0 0 15px ${card.color}20`
                }}
              >
                {card.icon}
              </div>

              {/* Content */}
              <div className="relative z-10 flex-1">
                <h3 className="font-syne font-bold text-lg text-white mb-3">
                  {card.title}
                </h3>
                <ul className="space-y-2">
                  {card.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2 font-grotesk text-sm text-slate-400 group-hover:text-slate-300 transition-colors">
                      <span className="mt-1 flex-shrink-0" style={{ color: card.color }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-3 h-3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
