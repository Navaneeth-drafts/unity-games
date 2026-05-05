import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  {
    num: '1',
    title: 'Visit & Sign Up',
    sub: 'Google OAuth login',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>,
    color: '#00d4ff'
  },
  {
    num: '2',
    title: 'Choose Game',
    sub: '3DBall · PushBlock · Crawler',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><rect x="2" y="6" width="20" height="12" rx="2" ry="2"/><line x1="12" y1="12" x2="12" y2="12"/><line x1="16" y1="12" x2="16" y2="12"/></svg>,
    color: '#7c3aed'
  },
  {
    num: '3',
    title: 'Get Your Agent',
    sub: 'Upload ONNX or buy from market',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>,
    color: '#ff2d78'
  },
  {
    num: '4',
    title: 'Enter Competition',
    sub: 'Pay fee → join pool',
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>,
    color: '#00d4ff'
  },
]

export default function JourneySection() {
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
    <section id="journey" ref={sectionRef} className="relative py-28 px-4 md:px-8 lg:px-16 overflow-hidden bg-grid">
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(0,212,255,0.05) 0%, transparent 60%)',
      }} />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header */}
        <div ref={headerRef} className="text-center mb-16">
          <p className="section-eyebrow mb-3 uppercase tracking-widest text-[#00d4ff]">End-to-End User Journey</p>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white">
            From Login to <span className="text-gradient">Competition</span>
          </h2>
        </div>

        {/* 2x4 Grid */}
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
