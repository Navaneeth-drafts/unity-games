import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  {
    num: '5',
    title: 'Match Simulation',
    sub: 'Unity headless runs agents',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
    color: '#7c3aed'
  },
  {
    num: '6',
    title: 'Results & Rankings',
    sub: 'ELO updated · scores logged',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    color: '#ff2d78'
  },
  {
    num: '7',
    title: 'Prize Distribution',
    sub: 'Auto payout by ranking',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>,
    color: '#00d4ff'
  },
  {
    num: '8',
    title: 'Replay & Analytics',
    sub: 'Watch match · view stats',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
    color: '#7c3aed'
  }
]

export default function JourneySection2() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const gridRef    = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Header Animation
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )
      
      // Grid Items Stagger
      if (gridRef.current) {
        gsap.fromTo(gridRef.current.children,
          { opacity: 0, y: 40, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, stagger: 0.1, duration: 0.8, ease: 'back.out(1.2)',
            scrollTrigger: { trigger: gridRef.current, start: 'top 80%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="journey-2" ref={sectionRef} className="relative py-28 px-4 md:px-8 lg:px-16 overflow-hidden bg-grid">
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(124,58,237,0.05) 0%, transparent 60%)',
      }} />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header */}
        <div ref={headerRef} className="text-center mb-16">
          <p className="section-eyebrow mb-3 uppercase tracking-widest text-[#00d4ff]">End-to-End User Journey</p>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white">
            From Simulation to <span className="text-gradient">Payout</span>
          </h2>
        </div>

        {/* 1x4 Grid */}
        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, idx) => (
            <div 
              key={idx} 
              className="glass rounded-2xl p-6 relative group overflow-hidden transition-all duration-300 hover:-translate-y-1"
              style={{ borderTop: `2px solid ${step.color}30` }}
            >
              {/* Hover Glow Background */}
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none"
                style={{ background: `radial-gradient(circle at center, ${step.color}, transparent 70%)` }}
              />

              <div className="flex flex-col h-full relative z-10">
                {/* Top Row: Glowing Circle + Icon */}
                <div className="flex items-center justify-between mb-8">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center font-syne font-bold text-white shadow-lg"
                    style={{ 
                      background: 'rgba(255,255,255,0.05)',
                      border: `1px solid ${step.color}`,
                      boxShadow: `0 0 15px ${step.color}40, inset 0 0 10px ${step.color}20`
                    }}
                  >
                    {step.num}
                  </div>
                  <div style={{ color: step.color }} className="opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">
                    {step.icon}
                  </div>
                </div>

                {/* Bottom Row: Title + Subtitle */}
                <div className="mt-auto">
                  <h3 className="font-syne font-bold text-lg text-white mb-2 group-hover:text-white transition-colors duration-300">
                    {step.title}
                  </h3>
                  <p className="font-grotesk text-sm text-slate-400 leading-relaxed">
                    {step.sub}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
