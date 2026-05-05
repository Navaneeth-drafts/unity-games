import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  {
    title: 'UPLOAD',
    color: '#00d4ff',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
    bullets: [
      'User submits ONNX model',
      'File size & format check',
      'Digital signature validation',
      'Metadata extraction'
    ]
  },
  {
    title: 'SANDBOX',
    color: '#7c3aed',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="7.5 4.21 12 6.81 16.5 4.21" />
        <polyline points="7.5 19.79 7.5 14.6 3 12" />
        <polyline points="21 12 16.5 14.6 16.5 19.79" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
    bullets: [
      'Isolated test environment',
      'Dummy observations fed',
      'Output shape verified',
      'Performance baseline measured'
    ]
  },
  {
    title: 'REGISTER',
    color: '#ff2d78',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    bullets: [
      'Model hash stored',
      'Version tag assigned',
      'Linked to user account',
      'Listed as competition-ready'
    ]
  },
  {
    title: 'COMPETE',
    color: '#f59e0b',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
    bullets: [
      'Agent queued for matches',
      'ONNX runtime loads model',
      'Observations → inference loop',
      'Actions sent to Unity'
    ]
  },
  {
    title: 'TRACK',
    color: '#10b981',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M12 20v-6M6 20V10M18 20V4" />
      </svg>
    ),
    bullets: [
      'Win/loss recorded',
      'ELO updated',
      'Leaderboard refreshed',
      'Replay stored'
    ]
  }
]

export default function AiAgentPipelineSection() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const pipelineRef = useRef(null)
  const footerRef = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Header Animation
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )
      
      // Staggered reveal for pipeline cards and arrows
      if (pipelineRef.current) {
        gsap.fromTo(pipelineRef.current.children,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, stagger: 0.15, duration: 0.8, ease: 'back.out(1.2)', scrollTrigger: { trigger: pipelineRef.current, start: 'top 75%' } }
        )
      }

      // Footer highlight animation
      if (footerRef.current) {
        gsap.fromTo(footerRef.current,
          { opacity: 0, scale: 0.95 },
          { opacity: 1, scale: 1, delay: 0.5, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: pipelineRef.current, start: 'top 60%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="pipeline" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden bg-transparent">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 50% 0%, rgba(124,58,237,0.06) 0%, transparent 60%)'
      }} />

      <div className="max-w-[1400px] mx-auto relative z-10">
        
        {/* Header */}
        <div ref={headerRef} className="text-center mb-20">
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            AI Agent <span className="text-gradient">Pipeline</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            The end-to-end journey of an AI model from submission to global ranking
          </p>
        </div>

        {/* Horizontal Pipeline (Stacks on Mobile) */}
        <div ref={pipelineRef} className="flex flex-col xl:flex-row items-center xl:items-stretch justify-center gap-4 lg:gap-6 xl:gap-4 mb-20">
          {STEPS.map((step, index) => (
            <div key={step.title} className="flex flex-col xl:flex-row items-center w-full xl:w-auto flex-1">
              
              {/* Vertical Card */}
              <div 
                className="group relative w-full glass rounded-2xl p-6 md:p-8 flex-1 transition-all duration-300 hover:-translate-y-2 hover:scale-[1.02] cursor-default"
                style={{ 
                  border: '1px solid rgba(255,255,255,0.05)',
                  background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.2) 100%)'
                }}
              >
                {/* Hover Glow Edge */}
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                  style={{ border: `1px solid ${step.color}50`, boxShadow: `0 0 30px ${step.color}15, inset 0 0 20px ${step.color}10` }}
                />

                {/* Top Icon with Neon Glow */}
                <div className="flex justify-center mb-6">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center bg-black/50 border transition-all duration-300 group-hover:scale-110"
                    style={{ 
                      borderColor: `${step.color}40`, 
                      color: step.color,
                      boxShadow: `0 0 20px ${step.color}20` 
                    }}
                  >
                    {step.icon}
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-center font-syne font-bold text-xl text-white mb-6 tracking-wide group-hover:text-gradient transition-colors">
                  {index + 1}. {step.title}
                </h3>

                {/* Bullet Points */}
                <ul className="space-y-3">
                  {step.bullets.map((bullet, i) => (
                    <li key={i} className="flex items-start text-left">
                      <span 
                        className="inline-block mt-1 mr-3 flex-shrink-0"
                        style={{ color: step.color }}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-3 h-3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                      <span className="font-grotesk text-sm text-slate-400 group-hover:text-slate-300 transition-colors leading-snug">
                        {bullet}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Animated Arrow connecting steps (Visible only between cards) */}
              {index < STEPS.length - 1 && (
                <div className="flex justify-center items-center py-6 xl:py-0 xl:px-2 2xl:px-4">
                  {/* Vertical arrow for mobile */}
                  <div className="xl:hidden w-px h-8 relative overflow-hidden bg-white/10">
                    <div className="absolute top-0 left-0 w-full h-full animate-flow-down" style={{ background: `linear-gradient(to bottom, transparent, ${STEPS[index+1].color}, transparent)` }} />
                    <svg className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
                  </div>
                  
                  {/* Horizontal arrow for desktop */}
                  <div className="hidden xl:flex items-center w-8 2xl:w-12 h-px relative overflow-hidden bg-white/10">
                    <div className="absolute top-0 left-0 w-full h-full animate-flow-right" style={{ background: `linear-gradient(to right, transparent, ${STEPS[index+1].color}, transparent)` }} />
                    <svg className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                  </div>
                </div>
              )}

            </div>
          ))}
        </div>

        {/* CSS for flowing arrows */}
        <style>{`
          @keyframes flowRight {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          @keyframes flowDown {
            0% { transform: translateY(-100%); }
            100% { transform: translateY(100%); }
          }
          .animate-flow-right {
            animation: flowRight 2s linear infinite;
          }
          .animate-flow-down {
            animation: flowDown 2s linear infinite;
          }
        `}</style>

        {/* Bottom Highlight Note */}
        <div ref={footerRef} className="flex justify-center">
          <div className="inline-flex items-center gap-3 py-3 px-6 md:px-8 rounded-full border bg-black/40 backdrop-blur-md shadow-[0_0_30px_rgba(255,45,120,0.15)] transition-all hover:shadow-[0_0_40px_rgba(255,45,120,0.25)]"
               style={{ borderColor: 'rgba(255,45,120,0.3)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#ff2d78" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 flex-shrink-0">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <p className="font-mono text-xs md:text-sm tracking-wide text-slate-300">
              <span className="text-[#ff2d78] font-bold">Every model is immutably locked</span> after competition registration — ensuring integrity
            </p>
          </div>
        </div>

      </div>
    </section>
  )
}
