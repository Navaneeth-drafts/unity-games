import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const CARDS = [
  {
    badge: 'PRIMARY',
    badgeColor: '#f59e0b',
    title: 'Competition Entry Fees',
    desc: '10% platform commission on every prize pool',
    label: 'Core recurring revenue',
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
    accentColor: '#f59e0b',
    gradientFrom: 'rgba(245,158,11,0.08)',
    gradientTo: 'transparent'
  },
  {
    badge: 'SECONDARY',
    badgeColor: '#00d4ff',
    title: 'Marketplace Commission',
    desc: '15–20% on agent sales & resales',
    label: 'Network effect driven',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    accentColor: '#00d4ff',
    gradientFrom: 'rgba(0,212,255,0.08)',
    gradientTo: 'transparent'
  },
  {
    badge: 'TERTIARY',
    badgeColor: '#f59e0b',
    title: 'Premium Agent Sales',
    desc: 'First-party high-performance agents',
    label: 'High margin product',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    accentColor: '#f59e0b',
    gradientFrom: 'rgba(245,158,11,0.08)',
    gradientTo: 'transparent'
  },
  {
    badge: 'FUTURE',
    badgeColor: '#00d4ff',
    title: 'Training-as-a-Service',
    desc: 'Cloud RL training for users without GPUs',
    label: 'Expansion revenue',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
        <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-1.16Z" />
        <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-1.16Z" />
      </svg>
    ),
    accentColor: '#00d4ff',
    gradientFrom: 'rgba(0,212,255,0.08)',
    gradientTo: 'transparent'
  }
]

export default function MonetizationSection() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const cardsRef   = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )

      if (cardsRef.current) {
        gsap.fromTo(cardsRef.current.children,
          { opacity: 0, y: 60, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, stagger: 0.15, duration: 0.9, ease: 'back.out(1.3)',
            scrollTrigger: { trigger: cardsRef.current, start: 'top 78%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="monetization" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden">

      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 80% 50% at 50% 50%, rgba(245,158,11,0.04) 0%, transparent 65%)'
      }} />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Header */}
        <div ref={headerRef} className="text-center mb-20">
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            Monetization <span className="text-gradient">Model</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            Multiple revenue streams designed for long-term, compounding growth
          </p>
        </div>

        {/* 4 Cards — Horizontal Grid */}
        <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {CARDS.map((card) => (
            <div
              key={card.badge}
              className="group relative glass rounded-2xl p-7 flex flex-col overflow-hidden transition-all duration-400 hover:-translate-y-2 cursor-default"
              style={{ border: '1px solid rgba(255,255,255,0.05)' }}
            >
              {/* Gradient background blob on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${card.gradientFrom}, ${card.gradientTo} 70%)`,
                }}
              />

              {/* Glowing border on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ border: `1px solid ${card.accentColor}35`, boxShadow: `0 0 30px ${card.accentColor}10, inset 0 0 20px ${card.accentColor}08` }}
              />

              {/* Badge pill */}
              <div
                className="inline-flex self-start items-center px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-widest mb-6 border"
                style={{
                  color: card.badgeColor,
                  borderColor: `${card.badgeColor}40`,
                  background: `${card.badgeColor}12`
                }}
              >
                {card.badge}
              </div>

              {/* Icon */}
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center bg-black/40 border mb-6 transition-all duration-300 group-hover:scale-110 relative z-10"
                style={{
                  borderColor: `${card.accentColor}35`,
                  color: card.accentColor,
                  boxShadow: `0 0 18px ${card.accentColor}20`
                }}
              >
                {card.icon}
              </div>

              {/* Title */}
              <h3 className="font-syne font-bold text-xl text-white mb-3 leading-snug relative z-10">
                {card.title}
              </h3>

              {/* Description */}
              <p className="font-grotesk text-slate-400 text-sm leading-relaxed mb-6 flex-1 relative z-10">
                {card.desc}
              </p>

              {/* Revenue Label Tag */}
              <div
                className="mt-auto inline-flex items-center gap-2 py-2 px-4 rounded-lg border relative z-10"
                style={{
                  background: `${card.accentColor}08`,
                  borderColor: `${card.accentColor}25`
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ background: card.accentColor }}
                />
                <span
                  className="font-mono text-[11px] tracking-wide"
                  style={{ color: card.accentColor }}
                >
                  {card.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
