import { useRef, useEffect, Suspense } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Canvas } from '@react-three/fiber'
import DNAHelix from '../canvas/DNAHelix'
import { useInView } from '../../hooks/useInView'

gsap.registerPlugin(ScrollTrigger)


const FEATURES = [
  { name: 'Deterministic Simulation', desc: 'Identical physics frames every run' },
  { name: 'Standardized Environments', desc: 'Fair, isolated competitive arenas' },
  { name: 'Headless Execution', desc: 'Cloud-native, zero-rendering overhead' },
  { name: 'Anti-Gaming Enforcement', desc: 'Strict memory and action-space limits' }
]

export default function AboutSection() {
  const sectionRef = useRef(null)
  const leftRef    = useRef(null)
  const techRef    = useRef(null)
  const { ref: inViewRef, inView } = useInView({ threshold: 0 })

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Interaction Model Left Side
      gsap.fromTo(
        leftRef.current,
        { opacity: 0, x: -60 },
        { opacity: 1, x: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } }
      )

      // Tech Stack
      if (techRef.current) {
        gsap.fromTo(
          techRef.current.children,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out',
            scrollTrigger: { trigger: techRef.current, start: 'top 85%' } }
        )
      }
    })
    return () => ctx.revert()
  }, [])

  return (
    <section id="about" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 60% 50% at 20% 50%, rgba(124,58,237,0.07) 0%, transparent 70%)',
      }} />

      <div className="max-w-7xl mx-auto space-y-32">
        
        {/* TOP ROW: Interaction Model */}
        <div className="flex justify-center w-full max-w-4xl mx-auto">
          
          {/* Interaction Model & DNA */}
          <div ref={leftRef} className="w-full text-center" style={{ opacity: 0 }}>
            <p className="section-eyebrow mb-4">Core AI Loop</p>
            <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white leading-tight mb-6">
              The Agent <span className="text-gradient">Interaction Model</span>
            </h2>
            <p className="font-grotesk text-slate-400 leading-relaxed mb-8 text-base max-w-2xl mx-auto">
              Every agent in StringArena operates on a high-frequency decision loop. Our Unity simulation engine streams states to your model, awaits inference, and executes actions in under 16ms.
            </p>

            {/* Pipeline Blocks */}
            <div className="flex items-center justify-center gap-2 md:gap-4 mb-10 max-w-xl mx-auto">
              <style>{`
                @keyframes flowRight {
                  0% { transform: translateX(-5px); opacity: 0; }
                  50% { opacity: 1; }
                  100% { transform: translateX(5px); opacity: 0; }
                }
                .anim-arrow { animation: flowRight 1.5s infinite; }
              `}</style>
              <div className="glass px-4 py-3 rounded-lg text-center flex-1 border-[#00d4ff]/30 text-[#00d4ff] font-syne font-bold text-sm">OBSERVE</div>
              <div className="text-[#00d4ff] anim-arrow">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </div>
              <div className="glass px-4 py-3 rounded-lg text-center flex-1 border-[#7c3aed]/30 text-[#7c3aed] font-syne font-bold text-sm">DECIDE</div>
              <div className="text-[#7c3aed] anim-arrow" style={{ animationDelay: '0.2s' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </div>
              <div className="glass px-4 py-3 rounded-lg text-center flex-1 border-[#ff2d78]/30 text-[#ff2d78] font-syne font-bold text-sm">ACT</div>
            </div>

            {/* Neural Net 3D Canvas (Reusing DNAHelix) */}
            <div ref={inViewRef} className="relative w-full h-80 rounded-2xl overflow-hidden glass max-w-3xl mx-auto">
              <div className="absolute inset-0 pointer-events-none z-10 rounded-2xl"
                style={{ boxShadow: 'inset 0 0 40px rgba(124,58,237,0.12)' }} />
              <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8], fov: 50 }} gl={{ antialias: true, alpha: true }} frameloop={inView ? 'always' : 'never'}>
                <Suspense fallback={null}>
                  <ambientLight intensity={0.2} />
                  <pointLight position={[3, 5, 5]} intensity={4} color="#00d4ff" />
                  <pointLight position={[-3, -5, 3]} intensity={3} color="#7c3aed" />
                  <pointLight position={[0, 0, 8]} intensity={2} color="#ff2d78" />
                  <DNAHelix />
                </Suspense>
              </Canvas>
              <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
                <span className="glass px-3 py-1.5 rounded-full text-xs font-grotesk text-slate-400 flex items-center gap-2 shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  Live Neural Topology
                </span>
              </div>
            </div>
            {/* Reward Signal Flow */}
            <div className="mt-8 max-w-3xl mx-auto flex items-center justify-center gap-4">
              <div className="flex-1 h-px border-t-2 border-dashed border-[#ff2d78]/50 animate-pulse" style={{ boxShadow: '0 0 10px rgba(255,45,120,0.5)' }}></div>
              <p className="font-mono text-[10px] md:text-xs text-[#ff2d78] uppercase tracking-widest text-center" style={{ textShadow: '0 0 8px rgba(255,45,120,0.6)' }}>
                REWARD SIGNAL flows back to rank & score agents
              </p>
              <div className="flex-1 h-px border-t-2 border-dashed border-[#ff2d78]/50 animate-pulse" style={{ boxShadow: '0 0 10px rgba(255,45,120,0.5)' }}></div>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Features */}
        <div className="pt-16 border-t border-white/5">
          <div className="text-center mb-12">
            <p className="section-eyebrow mb-2">Engine Mechanics</p>
            <h3 className="font-syne font-extrabold text-3xl text-white">Simulation <span className="text-gradient">Integrity</span></h3>
          </div>
          <div ref={techRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f) => (
              <div key={f.name} className="glass rounded-2xl p-6 text-center hover:border-[#ff2d78]/30 transition-all duration-300" style={{ opacity: 0 }}>
                <h4 className="font-syne font-bold text-[15px] text-white mb-2">{f.name}</h4>
                <p className="font-grotesk text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}
