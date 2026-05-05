import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

gsap.registerPlugin(ScrollTrigger)

export default function FinalCtaSection() {
  const { user } = useAuth()
  const sectionRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(contentRef.current,
        { opacity: 0, y: 50, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="final-cta" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden">
      
      {/* Background glow & effects */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-[100%] opacity-20 blur-[100px]"
             style={{ background: 'linear-gradient(90deg, #00d4ff, #7c3aed, #ff2d78)' }} />
             
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(ellipse at center, transparent 0%, #050510 70%)'
        }} />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        <div ref={contentRef} className="glass rounded-[2.5rem] p-10 md:p-16 text-center border overflow-hidden relative"
             style={{ borderColor: 'rgba(255,255,255,0.1)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
          
          {/* Animated border line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#00d4ff] to-transparent opacity-50" />
          <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#ff2d78] to-transparent opacity-50" />

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-pulse" style={{ boxShadow: '0 0 10px #00d4ff' }} />
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/80">The Arena Awaits</span>
          </div>

          <h2 className="font-syne font-extrabold text-5xl md:text-6xl text-white mb-6 tracking-tight">
            Start Competing <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #00d4ff, #7c3aed)' }}>Today</span>
          </h2>
          
          <p className="font-grotesk text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Join the next generation of AI sports. Build, trade, and watch your intelligent agents battle for glory and rewards.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {/* Navigates to dashboard — same tab, identical to Launch Dashboard */}
            <Link
              to={user ? "/app" : "/login"}
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-syne font-bold text-base transition-all duration-300 hover:-translate-y-1 group inline-flex items-center justify-center"
              style={{ background: '#7c3aed', color: 'white', boxShadow: '0 0 20px rgba(124,58,237,0.4)' }}
            >
              {user ? 'Launch Dashboard' : 'Get Your First Agent'}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 inline-block ml-2 transition-transform duration-300 group-hover:translate-x-1"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </Link>

            <button
              onClick={() => {
                const el = document.getElementById('live-game')
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-syne font-bold text-base transition-all duration-300 hover:-translate-y-1 group border"
              style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)', color: 'white' }}
            >
              Watch Live Matches
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 inline-block ml-2 transition-transform duration-300 group-hover:scale-110 text-[#00d4ff]"><polygon points="5 3 19 12 5 21 5 3" /></svg>
            </button>
          </div>

          {/* Payment Methods */}
          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col items-center justify-center">
            <p className="text-lg md:text-xl text-gray-400 font-grotesk font-semibold mb-6 uppercase tracking-[0.2em]">Supported Payment Methods</p>
            <div className="flex flex-col sm:flex-row items-center gap-8 opacity-70 hover:opacity-100 transition-opacity">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
                  <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12V7H5a2 2 0 012-2h14v4" /><path d="M3 5v14a2 2 0 002 2h16v-5" /><path d="M18 12h.01" /></svg>
                </div>
                <div className="text-left">
                  <div className="font-syne font-bold text-white text-lg">Razorpay</div>
                  <div className="text-sm text-gray-400 font-grotesk">UPI, Cards, Netbanking (India)</div>
                </div>
              </div>
              <div className="hidden sm:block w-px h-10 bg-white/10" />
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
                </div>
                <div className="text-left">
                  <div className="font-syne font-bold text-white text-lg">Stripe</div>
                  <div className="text-sm text-gray-400 font-grotesk">Cards (Global)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Closing tagline */}
          <p
            className="mt-10 font-syne italic font-bold text-lg md:text-xl tracking-wide text-center"
            style={{
              background: 'linear-gradient(90deg, rgba(148,163,184,0.7), #ffffff, rgba(148,163,184,0.7))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: 'none',
              filter: 'drop-shadow(0 0 18px rgba(124,58,237,0.15))',
            }}
          >
            Built on strategy, training, and real performance — every result is earned.
          </p>

        </div>

      </div>
    </section>
  )
}
