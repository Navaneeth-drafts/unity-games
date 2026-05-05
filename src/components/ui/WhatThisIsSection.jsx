import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const CARDS = [
  {
    num: '01',
    title: 'Own AI Agents',
    desc: 'Buy or build intelligent agents',
    color: '#00d4ff',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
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
    title: 'Enter Competitions',
    desc: 'Your agents compete automatically',
    color: '#7c3aed',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    )
  },
  {
    num: '03',
    title: 'Earn & Reinvest',
    desc: 'Win rewards and improve your agents',
    color: '#ff2d78',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    )
  }
]

export default function WhatThisIsSection() {
  const sectionRef = useRef(null)
  const cardsRef   = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      const cards = Array.from(cardsRef.current.children)
      
      cards.forEach((card, i) => {
        gsap.fromTo(card,
          { 
            opacity: 0, 
            y: 60, 
            scale: 0.9,
            filter: 'brightness(0.5) saturate(0.5)'
          },
          { 
            opacity: 1, 
            y: 0, 
            scale: 1,
            filter: 'brightness(1.8) saturate(1.2)',
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              toggleActions: 'play none none reverse'
            }
          }
        )
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="what-this-is" ref={sectionRef} className="relative py-32 px-6 overflow-hidden bg-[#050510]">
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block font-mono text-[10px] tracking-[0.3em] uppercase text-[#00d4ff] mb-4 px-4 py-1.5 rounded-full border border-[#00d4ff]/30 bg-[#00d4ff]/10">
            ⚡ StringArena Process
          </span>
          <h2 className="font-syne font-extrabold text-3xl md:text-4xl text-white tracking-tight">
            Simple <span className="text-gradient">Steps</span> to Dominate
          </h2>
        </div>

        {/* Vertical/Grid Cards */}
        <div 
          ref={cardsRef} 
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {CARDS.map((card) => (
            <div
              key={card.num}
              className="group relative rounded-3xl p-8 flex flex-col items-center text-center transition-all duration-500 border border-white/40 shadow-2xl"
              style={{ 
                background: 'rgba(50, 50, 80, 0.95)',
                backdropFilter: 'blur(20px)',
                minHeight: '300px'
              }}
            >
              {/* Glow background */}
              <div 
                className="absolute inset-0 opacity-20 transition-opacity duration-500 group-hover:opacity-40 rounded-3xl"
                style={{ background: `radial-gradient(circle at center, ${card.color} 0%, transparent 70%)` }}
              />

              <span
                className="font-mono text-4xl font-black mb-6 italic"
                style={{ color: card.color, textShadow: `0 0 20px ${card.color}40` }}
              >
                {card.num}
              </span>

              {/* Icon */}
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center bg-black/60 border-2 mb-6 transition-all duration-500 group-hover:scale-110 relative z-10"
                style={{
                  borderColor: card.color,
                  color: card.color,
                  boxShadow: `0 0 30px ${card.color}40`
                }}
              >
                {card.icon}
              </div>

              <h3 className="font-syne font-bold text-xl text-white mb-3 relative z-10">
                {card.title}
              </h3>

              <p className="font-grotesk text-white text-sm leading-relaxed relative z-10 font-medium">
                {card.desc}
              </p>

              {/* Step indicator line */}
              <div 
                className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1.5 w-0 rounded-t-full transition-all duration-700 group-hover:w-1/2"
                style={{ background: card.color, boxShadow: `0 0 20px ${card.color}` }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
