import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const FLOW_STEPS = [
  {
    title: 'Credits',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v8" />
        <path d="M8 12h8" />
      </svg>
    ),
    color: '#00d4ff'
  },
  {
    title: 'Agents',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <rect x="3" y="11" width="18" height="10" rx="2" />
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v4" />
      </svg>
    ),
    color: '#7c3aed'
  },
  {
    title: 'Matches',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
    color: '#ff2d78'
  },
  {
    title: 'Rewards',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    ),
    color: '#10b981'
  }
]

export default function EarnRewardsSection() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const flowRef = useRef(null)
  const explainRef = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Header Animation
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )

      // Explain Cards Animation
      if (explainRef.current) {
        gsap.fromTo(explainRef.current.children,
          { opacity: 0, y: 40, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, stagger: 0.15, duration: 0.8, ease: 'back.out(1.2)', scrollTrigger: { trigger: explainRef.current, start: 'top 80%' } }
        )
      }

      // Flow Sequence Animation
      if (flowRef.current) {
        const items = flowRef.current.querySelectorAll('.flow-item')
        const arrows = flowRef.current.querySelectorAll('.flow-arrow')

        const tl = gsap.timeline({
          scrollTrigger: { trigger: flowRef.current, start: 'top 75%' }
        })

        items.forEach((item, i) => {
          tl.fromTo(item, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.5)' })
          if (arrows[i]) {
            tl.fromTo(arrows[i], { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3 }, "-=0.2")
          }
        })
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="earn-rewards" ref={sectionRef} className="relative py-28 px-4 md:px-8 lg:px-16">
      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header */}
        <div ref={headerRef} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#10b981]/30 bg-[#10b981]/5 mb-5">
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#10b981]">💰 Economics</span>
          </div>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            Earn <span className="text-gradient">Rewards</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            A sustainable ecosystem where skill and strategy translate into real value.
          </p>
        </div>

        {/* Explain Grid */}
        <div ref={explainRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {[
            { title: 'Enter Competitions', desc: 'Use credits to join live matches across different games and skill brackets.', color: '#00d4ff' },
            { title: 'Top Agents Win', desc: 'Perform well in matches to secure your share of the prize pool.', color: '#ff2d78' },
            { title: 'Reinvest to Improve', desc: 'Use winnings to buy better agents or fund custom RL training.', color: '#10b981' }
          ].map((item, idx) => (
            <div
              key={idx}
              className="glass rounded-2xl p-8 relative overflow-hidden transition-all duration-300 hover:-translate-y-1"
              style={{ borderTop: `2px solid ${item.color}30`, borderBottom: '1px solid rgba(255,255,255,0.05)', borderLeft: '1px solid rgba(255,255,255,0.05)', borderRight: '1px solid rgba(255,255,255,0.05)' }}
            >
              {/* Hover glow */}
              <div
                className="absolute inset-0 opacity-0 hover:opacity-10 transition-opacity duration-500 pointer-events-none"
                style={{ background: `radial-gradient(circle at center, ${item.color}, transparent 70%)` }}
              />
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-syne font-bold text-white mb-6"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: `1px solid ${item.color}`,
                  boxShadow: `0 0 15px ${item.color}40`
                }}
              >
                0{idx + 1}
              </div>
              <h3 className="font-syne font-bold text-xl text-white mb-3">{item.title}</h3>
              <p className="font-grotesk text-slate-400 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Visual Flow Cycle */}
        <div className="relative glass rounded-3xl p-8 md:p-12 border border-white/10 overflow-hidden">
          {/* Subtle background flow effect */}
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.03) 10px, rgba(255,255,255,0.03) 20px)'
          }} />

          <p className="text-center font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-10">The Value Cycle</p>

          <div ref={flowRef} className="flex flex-wrap md:flex-nowrap items-center justify-center gap-4 md:gap-8 relative z-10">
            {FLOW_STEPS.map((step, idx) => (
              <div key={idx} className="flex items-center gap-4 md:gap-8">
                {/* Flow Item */}
                <div className="flow-item flex flex-col items-center gap-3">
                  <div
                    className="w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center bg-black/40 border transition-transform duration-300 hover:scale-110 relative"
                    style={{
                      borderColor: `${step.color}40`,
                      color: step.color,
                      boxShadow: `0 0 20px ${step.color}20`
                    }}
                  >
                    {step.icon}
                    {/* Pulsing dot indicator */}
                    <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse" style={{ background: step.color, boxShadow: `0 0 8px ${step.color}` }} />
                  </div>
                  <span className="font-syne font-bold text-sm text-white tracking-wide">{step.title}</span>
                </div>

                {/* Arrow connecting to next */}
                {idx < FLOW_STEPS.length - 1 && (
                  <div className="flow-arrow hidden md:flex items-center text-slate-600">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* "Repeat" return arrow for desktop */}
          <div className="hidden md:block absolute bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-8 border-b-2 border-l-2 border-r-2 border-dashed border-slate-700/50 rounded-b-2xl opacity-50" />
          <div className="hidden md:flex absolute bottom-2 left-1/2 -translate-x-1/2 items-center justify-center px-4 py-1 glass rounded-full border border-white/5 text-[10px] font-mono tracking-widest text-slate-400">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 mr-1"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
            REPEAT
          </div>

        </div>

      </div>
    </section>
  )
}
