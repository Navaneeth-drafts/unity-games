import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useInView } from '../../hooks/useInView'

gsap.registerPlugin(ScrollTrigger)

function AnimatedNumber({ value, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0)
  const { ref: inViewRef, inView } = useInView({ threshold: 0.1 })
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (inView && !hasAnimated.current) {
      hasAnimated.current = true
      const obj = { val: 0 }
      gsap.to(obj, {
        val: value,
        duration: 2.5,
        ease: 'power3.out',
        onUpdate: () => setCount(Math.round(obj.val))
      })
    }
  }, [inView, value])

  return <span ref={inViewRef}>{prefix}{count.toLocaleString()}{suffix}</span>
}

const TIMELINE_STEPS = [
  { title: 'Entry Fee Collected', icon: '🎟️' },
  { title: 'Match Queue', icon: '⏳' },
  { title: 'Simulation Runs', icon: '⚙️' },
  { title: 'Rankings Generated', icon: '📊' },
  { title: 'Auto Prize Payout', icon: '💸' },
]

export default function CompetitionSection() {
  const sectionRef = useRef(null)
  const leftRef = useRef(null)
  const rightRef = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(leftRef.current,
        { opacity: 0, x: -50 },
        { opacity: 1, x: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } }
      )
      gsap.fromTo(rightRef.current.children,
        { opacity: 0, x: 50 },
        { opacity: 1, x: 0, stagger: 0.15, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: rightRef.current, start: 'top 70%' } }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="competition" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at left bottom, rgba(0,212,255,0.05), transparent 50%)'
      }} />

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="section-eyebrow mb-3 uppercase tracking-widest text-[#00d4ff]">Competition & Reward System</p>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white">
            High Stakes <span className="text-gradient">Arenas</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* LEFT: Pool-Based Payout Card */}
          <div ref={leftRef} className="glass rounded-3xl p-8 relative overflow-hidden group hover:border-[#00d4ff]/30 transition-colors duration-500">
            {/* Ambient Background Glow inside card */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#00d4ff]/10 blur-[80px] rounded-full pointer-events-none" />
            
            <h3 className="font-syne font-bold text-2xl text-white mb-6 border-b border-white/10 pb-4">
              Pool-Based Payout Card
            </h3>
            
            <div className="mb-8 p-5 rounded-xl bg-white/5 border border-white/10 text-center shadow-inner">
              <p className="font-grotesk text-slate-300 flex flex-wrap items-center justify-center gap-2">
                <span className="text-[#00d4ff] font-bold text-xl"><AnimatedNumber value={10} /></span> Players 
                <span className="text-slate-500 mx-1">×</span> 
                <span className="text-[#00d4ff] font-bold text-xl"><AnimatedNumber value={100} prefix="₹" /></span> 
                <span className="text-slate-500 mx-1">=</span> 
                <span className="text-white font-syne font-extrabold text-3xl ml-1 drop-shadow-[0_0_15px_rgba(0,212,255,0.4)]">
                  <AnimatedNumber value={1000} prefix="₹" /> <span className="text-xl">Pool</span>
                </span>
              </p>
            </div>

            <ul className="space-y-3 font-grotesk">
              <li className="flex justify-between items-center p-3.5 rounded-lg bg-[#ff2d78]/10 border border-[#ff2d78]/30 shadow-[0_0_20px_rgba(255,45,120,0.1)] hover:bg-[#ff2d78]/20 transition-colors">
                <span className="font-bold text-white flex items-center gap-2">🥇 1st Place</span>
                <span className="text-slate-300 text-sm font-semibold tracking-wider">45%</span>
                <span className="font-syne font-extrabold text-[#ff2d78] text-xl drop-shadow-[0_0_8px_rgba(255,45,120,0.4)]"><AnimatedNumber value={450} prefix="₹" /></span>
              </li>
              <li className="flex justify-between items-center p-3.5 rounded-lg bg-[#7c3aed]/10 border border-[#7c3aed]/30 hover:bg-[#7c3aed]/20 transition-colors">
                <span className="font-bold text-white flex items-center gap-2">🥈 2nd Place</span>
                <span className="text-slate-300 text-sm font-semibold tracking-wider">25%</span>
                <span className="font-syne font-extrabold text-[#7c3aed] text-xl"><AnimatedNumber value={250} prefix="₹" /></span>
              </li>
              <li className="flex justify-between items-center p-3.5 rounded-lg bg-[#00d4ff]/10 border border-[#00d4ff]/30 hover:bg-[#00d4ff]/20 transition-colors">
                <span className="font-bold text-white flex items-center gap-2">🥉 3rd Place</span>
                <span className="text-slate-300 text-sm font-semibold tracking-wider">15%</span>
                <span className="font-syne font-extrabold text-[#00d4ff] text-xl"><AnimatedNumber value={150} prefix="₹" /></span>
              </li>
              <li className="flex justify-between items-center p-3.5 rounded-lg border border-white/5 hover:bg-white/5 transition-colors">
                <span className="text-slate-300 font-medium">4th–6th</span>
                <span className="text-slate-400 text-xs uppercase tracking-widest">5% each</span>
                <span className="font-syne font-bold text-white text-lg"><AnimatedNumber value={50} prefix="₹" /></span>
              </li>
              <li className="flex justify-between items-center p-3.5 rounded-lg border border-white/5 opacity-60 hover:opacity-100 transition-opacity">
                <span className="text-slate-400">Platform Fee</span>
                <span className="text-slate-500 text-xs uppercase tracking-widest">10%</span>
                <span className="font-syne font-bold text-slate-300 text-lg"><AnimatedNumber value={100} prefix="₹" /></span>
              </li>
            </ul>
          </div>

          {/* RIGHT: Timeline */}
          <div className="pl-0 lg:pl-12">
            <h3 className="font-syne font-bold text-3xl text-white mb-12">
              How Competitions Work
            </h3>
            {/* Timeline wrapper */}
            <div ref={rightRef} className="space-y-10 relative before:absolute before:inset-y-4 before:left-[23px] md:before:left-[27px] before:w-[2px] before:bg-gradient-to-b before:from-[#00d4ff] before:via-[#7c3aed] before:to-[#ff2d78] before:opacity-30 before:rounded-full">
              {TIMELINE_STEPS.map((step, idx) => (
                <div key={idx} className="flex items-center gap-6 md:gap-8 relative group" style={{ opacity: 0 }}>
                  {/* Timeline Glowing Node */}
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-full glass border-2 border-[#7c3aed]/40 flex items-center justify-center shrink-0 z-10 shadow-[0_0_15px_rgba(124,58,237,0.2)] group-hover:scale-110 group-hover:border-[#00d4ff] group-hover:shadow-[0_0_25px_rgba(0,212,255,0.4)] transition-all duration-300 bg-[#050510] text-xl">
                    {step.icon}
                  </div>
                  {/* Text Content */}
                  <div className="glass rounded-xl px-6 py-4 w-full group-hover:bg-white/5 group-hover:translate-x-2 transition-all duration-300 border-l-2 border-transparent group-hover:border-[#00d4ff]/50">
                    <h4 className="font-syne font-bold text-white text-lg md:text-xl tracking-wide">{step.title}</h4>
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
