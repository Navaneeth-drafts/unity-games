import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function SolutionSection() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const centerRef  = useRef(null)
  const itemsRef   = useRef([])

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Header Animation
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' } }
      )
      
      // Center Element Animation
      gsap.fromTo(centerRef.current,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 1.2, ease: 'elastic.out(1, 0.7)', scrollTrigger: { trigger: centerRef.current, start: 'top 80%' } }
      )

      // Spoke Items Animation
      itemsRef.current.forEach((el, i) => {
        if (!el) return
        gsap.fromTo(el,
          { opacity: 0, scale: 0.9, y: i > 1 ? 40 : -40 },
          { opacity: 1, scale: 1, y: 0, duration: 0.8, delay: 0.2 + (i * 0.1), ease: 'back.out(1.5)', scrollTrigger: { trigger: centerRef.current, start: 'top 80%' } }
        )
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="solution" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden">
      {/* Background Aurora */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at center, rgba(124,58,237,0.1) 0%, transparent 60%)'
      }} />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header */}
        <div ref={headerRef} className="text-center mb-24">
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-6">
            Our Solution — <span className="text-gradient">StringArena</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
            One unified platform that bridges AI development, competitive gaming, and real earnings
          </p>
        </div>

        {/* Hub & Spoke Layout */}
        <div className="relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-0 max-w-5xl mx-auto mb-24">
          
          {/* Connector Lines (Desktop only) */}
          <div className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-px bg-gradient-to-r from-[#00d4ff] via-[#7c3aed] to-[#ff2d78] -translate-y-1/2 opacity-30 z-0" />
          <div className="hidden md:block absolute top-[15%] bottom-[15%] left-1/2 w-px bg-gradient-to-b from-[#00d4ff] via-[#7c3aed] to-[#ff2d78] -translate-x-1/2 opacity-30 z-0" />

          {/* Left Items */}
          <div className="flex flex-col gap-12 w-full md:w-1/3 relative z-10">
            <div ref={el => itemsRef.current[0] = el} className="glass rounded-2xl p-6 text-center md:text-right border-l-2 md:border-l-0 md:border-r-2 border-[#00d4ff] hover:bg-white/5 transition-colors">
              <h4 className="font-syne font-bold text-xl text-white mb-2">Build Agents</h4>
              <p className="font-grotesk text-sm text-slate-400">RL training + ONNX upload</p>
            </div>
            
            <div ref={el => itemsRef.current[1] = el} className="glass rounded-2xl p-6 text-center md:text-right border-l-2 md:border-l-0 md:border-r-2 border-[#7c3aed] hover:bg-white/5 transition-colors">
              <h4 className="font-syne font-bold text-xl text-white mb-2">Earn Rewards</h4>
              <p className="font-grotesk text-sm text-slate-400">Pool-based prize payouts</p>
            </div>
          </div>

          {/* Center Element */}
          <div className="w-full md:w-1/3 flex justify-center relative z-20 my-8 md:my-0">
            <div ref={centerRef} className="w-56 h-56 rounded-full glass flex items-center justify-center text-center p-8 border-2 border-[#7c3aed]/50 shadow-[0_0_60px_rgba(124,58,237,0.4)] relative">
              <div className="absolute inset-0 rounded-full border border-[#00d4ff]/30 animate-[spin_10s_linear_infinite]" />
              <div className="absolute inset-2 rounded-full border border-[#ff2d78]/20 animate-[spin_15s_linear_infinite_reverse]" />
              <h3 className="font-syne font-extrabold text-2xl text-white leading-tight">
                StringArena<br />Platform
              </h3>
            </div>
          </div>

          {/* Right Items */}
          <div className="flex flex-col gap-12 w-full md:w-1/3 relative z-10">
            <div ref={el => itemsRef.current[2] = el} className="glass rounded-2xl p-6 text-center md:text-left border-r-2 md:border-r-0 md:border-l-2 border-[#ff2d78] hover:bg-white/5 transition-colors">
              <h4 className="font-syne font-bold text-xl text-white mb-2">Compete in Games</h4>
              <p className="font-grotesk text-sm text-slate-400">Unity ML-Agents arcade</p>
            </div>
            
            <div ref={el => itemsRef.current[3] = el} className="glass rounded-2xl p-6 text-center md:text-left border-r-2 md:border-r-0 md:border-l-2 border-[#00d4ff] hover:bg-white/5 transition-colors">
              <h4 className="font-syne font-bold text-xl text-white mb-2">Trade Agents</h4>
              <p className="font-grotesk text-sm text-slate-400">Performance marketplace</p>
            </div>
          </div>

        </div>

        {/* Bottom Text */}
        <div className="text-center mt-16">
          <p className="font-mono text-sm md:text-base text-[#00d4ff] tracking-widest uppercase inline-block px-6 py-3 rounded-full border border-[#00d4ff]/20 bg-[#00d4ff]/5">
            Esports for AI Agents — Build. Compete. Earn.
          </p>
        </div>

      </div>
    </section>
  )
}
