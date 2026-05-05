import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const PIPELINE_STEPS = [
  'Match created → added to Redis queue',
  'Orchestrator picks job → spins container',
  'Unity headless environment launched',
  'Agents (ONNX) loaded into runtime',
  'Simulation loop runs (observe → act)',
  'Final scores computed & stored',
  'Container destroyed → result returned'
]

const CARDS = [
  {
    title: 'Containerized',
    desc: 'Docker isolation per match',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    ),
    color: '#00d4ff'
  },
  {
    title: 'Horizontal Scale',
    desc: 'Kubernetes scaling workers',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
    color: '#7c3aed'
  },
  {
    title: 'Sealed Execution',
    desc: 'No network inside container',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    color: '#ff2d78'
  },
  {
    title: 'Result Logging',
    desc: 'Actions + replay stored',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
    color: '#10b981'
  }
]

export default function SimulationInfrastructureSection() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const stepsContainerRef = useRef(null)
  const lineRef = useRef(null)
  const cardsContainerRef = useRef(null)
  const stepRefs = useRef([])

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Header Animation
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )
      
      // Vertical Timeline Line Drawing
      if (lineRef.current) {
        gsap.fromTo(lineRef.current,
          { height: 0 },
          { height: '100%', duration: 1.5, ease: 'power2.inOut', scrollTrigger: { trigger: stepsContainerRef.current, start: 'top 70%', end: 'bottom 50%', scrub: 1 } }
        )
      }

      // Steps Animated Highlight on Scroll
      stepRefs.current.forEach((step, index) => {
        if (!step) return
        
        const dot = step.querySelector('.step-dot')
        const content = step.querySelector('.step-content')

        // Set initial state
        gsap.set([dot, content], { opacity: 0.3 })
        
        // Highlight when scrolling into view
        ScrollTrigger.create({
          trigger: step,
          start: 'top 65%',
          end: 'bottom 35%',
          onEnter: () => {
            gsap.to(dot, { opacity: 1, scale: 1.2, boxShadow: '0 0 20px #00d4ff', duration: 0.4, ease: 'power2.out' })
            gsap.to(content, { opacity: 1, x: 10, duration: 0.4, ease: 'power2.out' })
          },
          onLeave: () => {
            gsap.to(dot, { opacity: 0.3, scale: 1, boxShadow: 'none', duration: 0.4 })
            gsap.to(content, { opacity: 0.3, x: 0, duration: 0.4 })
          },
          onEnterBack: () => {
            gsap.to(dot, { opacity: 1, scale: 1.2, boxShadow: '0 0 20px #00d4ff', duration: 0.4, ease: 'power2.out' })
            gsap.to(content, { opacity: 1, x: 10, duration: 0.4, ease: 'power2.out' })
          },
          onLeaveBack: () => {
            gsap.to(dot, { opacity: 0.3, scale: 1, boxShadow: 'none', duration: 0.4 })
            gsap.to(content, { opacity: 0.3, x: 0, duration: 0.4 })
          }
        })
      })

      // Cards Slide-in Animation from Right
      if (cardsContainerRef.current) {
        gsap.fromTo(cardsContainerRef.current.children,
          { opacity: 0, x: 100 },
          { opacity: 1, x: 0, stagger: 0.2, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: cardsContainerRef.current, start: 'top 75%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="simulation" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden bg-transparent">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 100% 50%, rgba(0,212,255,0.05) 0%, transparent 50%)'
      }} />

      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div ref={headerRef} className="text-center mb-24">
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            Simulation <span className="text-gradient">Infrastructure</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            Secure, scalable, and isolated execution environments for every match
          </p>
        </div>

        {/* Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          
          {/* LEFT: Match Execution Pipeline */}
          <div className="relative">
            <h3 className="font-syne font-bold text-2xl text-white mb-10 pl-14">Match Execution Pipeline</h3>
            
            <div ref={stepsContainerRef} className="relative pl-6">
              {/* Vertical Timeline Line */}
              <div className="absolute left-[39px] top-0 bottom-0 w-px bg-white/10 z-0" />
              <div 
                ref={lineRef}
                className="absolute left-[39px] top-0 w-px bg-gradient-to-b from-[#00d4ff] via-[#7c3aed] to-transparent z-0"
                style={{ height: 0 }}
              />

              {PIPELINE_STEPS.map((step, index) => (
                <div 
                  key={index} 
                  ref={el => stepRefs.current[index] = el}
                  className="relative flex items-center mb-12 last:mb-0 group z-10"
                >
                  {/* Number Circle (Dot) */}
                  <div className="step-dot flex-shrink-0 w-10 h-10 rounded-full border border-white/20 bg-[#03030a] flex items-center justify-center font-mono text-sm text-[#00d4ff] mr-6 relative z-10 transition-colors">
                    {index + 1}
                  </div>
                  
                  {/* Content */}
                  <div className="step-content glass px-5 py-3 rounded-lg border border-white/5 font-grotesk text-slate-300 w-full shadow-lg">
                    {step}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Scaling & Isolation Cards */}
          <div>
            <h3 className="font-syne font-bold text-2xl text-white mb-10">Scaling & Isolation</h3>
            
            <div ref={cardsContainerRef} className="flex flex-col gap-6">
              {CARDS.map((card, i) => (
                <div 
                  key={card.title}
                  className="group relative p-6 rounded-2xl glass border transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl overflow-hidden cursor-default"
                  style={{ 
                    borderColor: 'rgba(255,255,255,0.05)',
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)'
                  }}
                >
                  {/* Hover Elevation & Border Glow */}
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                    style={{ border: `1px solid ${card.color}30`, boxShadow: `inset 0 0 20px ${card.color}10` }}
                  />

                  <div className="flex items-center gap-6 relative z-10">
                    {/* Icon Container with Glow Pulse */}
                    <div 
                      className="w-14 h-14 rounded-xl flex items-center justify-center bg-black/40 border transition-all duration-500 group-hover:scale-110"
                      style={{ 
                        borderColor: `${card.color}40`, 
                        color: card.color,
                        boxShadow: `0 0 0 ${card.color}00` // Initial shadow for pulse
                      }}
                    >
                      {/* Pulse effect via animation */}
                      <style>{`
                        .group:hover .pulse-icon-${i} {
                          animation: pulse-${i} 2s infinite;
                        }
                        @keyframes pulse-${i} {
                          0% { box-shadow: 0 0 0 0 ${card.color}60; }
                          70% { box-shadow: 0 0 0 15px transparent; }
                          100% { box-shadow: 0 0 0 0 transparent; }
                        }
                      `}</style>
                      <div className={`pulse-icon-${i} absolute inset-0 rounded-xl pointer-events-none`} />
                      <div className="relative z-10">{card.icon}</div>
                    </div>
                    
                    {/* Text Content */}
                    <div>
                      <h4 className="font-syne font-bold text-xl text-white mb-1 group-hover:text-gradient transition-all duration-300">
                        {card.title}
                      </h4>
                      <p className="font-grotesk text-slate-400">
                        {card.desc}
                      </p>
                    </div>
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
