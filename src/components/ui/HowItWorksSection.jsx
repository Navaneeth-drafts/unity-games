import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  {
    num: '01',
    title: 'Get an Agent',
    sub: 'Buy or build your AI',
    color: '#00d4ff',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <rect x="3" y="11" width="18" height="10" rx="2" />
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v4" />
        <line x1="8" y1="16" x2="8" y2="16" strokeWidth="3" strokeLinecap="round" />
        <line x1="16" y1="16" x2="16" y2="16" strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  },
  {
    num: '02',
    title: 'Train & Improve',
    sub: 'Increase ELO, performance',
    color: '#7c3aed',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    )
  },
  {
    num: '03',
    title: 'Enter Match',
    sub: 'Join competitions every few minutes',
    color: '#ff2d78',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    )
  },
  {
    num: '04',
    title: 'Watch & Win',
    sub: 'Earn rewards and climb leaderboard',
    color: '#10b981',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    )
  }
]

export default function HowItWorksSection() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const stepsRef   = useRef(null)
  const lineRef    = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Header fade in
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )

      if (stepsRef.current) {
        const cards = Array.from(stepsRef.current.children)
          .filter(c => !c.classList.contains('timeline-bg'))

        // Start hidden
        gsap.set(cards, { opacity: 0, y: 40 })
        if (lineRef.current) gsap.set(lineRef.current, { scaleX: 0, transformOrigin: 'left center' })

        // Non-pinned stagger — fires once when section enters viewport
        // Cards cascade in with a simple delay, NO scroll-pinning required.
        gsap.to(cards, {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: 'power3.out',
          stagger: 0.14,
          scrollTrigger: {
            trigger: stepsRef.current,
            start: 'top 78%',
          }
        })

        // Line grows after first card appears
        if (lineRef.current) {
          gsap.to(lineRef.current, {
            scaleX: 1,
            duration: 1.0,
            ease: 'power2.out',
            delay: 0.2,
            scrollTrigger: {
              trigger: stepsRef.current,
              start: 'top 78%',
            }
          })
        }
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="how-it-works" ref={sectionRef} className="relative py-28 px-4 md:px-8 lg:px-16">
      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header */}
        <div ref={headerRef} className="text-center mb-20">
          <span className="inline-block font-mono text-[11px] tracking-[0.25em] uppercase text-[#7c3aed] mb-4 px-4 py-1.5 rounded-full border border-[#7c3aed]/25 bg-[#7c3aed]/5">
            🧠 How It Works
          </span>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            Simple. Fast. <span className="text-gradient">Rewarding.</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-xl mx-auto">
            From zero to competing in minutes — no ML expertise required
          </p>
        </div>

        {/* Steps */}
        <div ref={stepsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">

          {/* Connecting line (desktop only) */}
          <div ref={lineRef} className="timeline-bg hidden lg:block absolute top-[52px] left-[12.5%] right-[12.5%] h-px pointer-events-none"
               style={{ background: 'linear-gradient(90deg, #00d4ff80, #7c3aed80, #ff2d7880, #10b98180)' }} />

          {STEPS.map((step, i) => (
            <div
              key={step.num}
              className="group relative glass rounded-2xl p-7 flex flex-col items-center text-center overflow-hidden transition-all duration-300 hover:-translate-y-2 cursor-default"
              style={{ border: '1px solid rgba(255,255,255,0.05)' }}
            >
              {/* Hover glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ border: `1px solid ${step.color}35`, boxShadow: `0 0 30px ${step.color}12, inset 0 0 20px ${step.color}08` }}
              />

              {/* Glowing number circle — sits on the connecting line */}
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center font-syne font-extrabold text-lg mb-6 relative z-10 transition-all duration-300 group-hover:scale-110"
                style={{
                  background: 'rgba(5,5,16,0.8)',
                  border: `1.5px solid ${step.color}`,
                  color: step.color,
                  boxShadow: `0 0 18px ${step.color}40, inset 0 0 12px ${step.color}15`
                }}
              >
                {step.num}
              </div>

              {/* Icon */}
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center bg-black/40 border mb-5 transition-all duration-300 group-hover:scale-105 relative z-10"
                style={{
                  borderColor: `${step.color}30`,
                  color: step.color,
                  boxShadow: `0 0 15px ${step.color}15`
                }}
              >
                {step.icon}
              </div>

              {/* Title */}
              <h3 className="font-syne font-bold text-xl text-white mb-2 relative z-10">
                {step.title}
              </h3>

              {/* Sub */}
              <p className="font-grotesk text-sm text-slate-400 group-hover:text-slate-300 transition-colors leading-relaxed relative z-10">
                {step.sub}
              </p>

              {/* Arrow connector for desktop — hidden on last card */}
              {i < STEPS.length - 1 && (
                <div
                  className="hidden lg:flex absolute -right-3 top-[52px] z-20 w-6 h-6 items-center justify-center rounded-full"
                  style={{ background: '#050510', border: `1px solid ${step.color}40` }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3 h-3" style={{ color: step.color }}>
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom CTA nudge */}
        <div className="text-center mt-14">
          <p className="font-grotesk text-slate-500 text-sm">
            Matches run automatically — your agent competes{' '}
            <span className="text-[#00d4ff] font-medium">24/7</span>
          </p>
        </div>

      </div>
    </section>
  )
}
