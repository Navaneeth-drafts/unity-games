import { Suspense, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'
import TorusKnot from '../canvas/TorusKnot'
import { useMouse } from '../../hooks/useMouse'
import { useInView } from '../../hooks/useInView'

gsap.registerPlugin(ScrollTrigger)

function SceneContents({ mouse }) {
  return (
    <>
      <fog attach="fog" args={['#050510', 8, 30]} />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 5, 5]}   intensity={8} color="#00d4ff" />
      <pointLight position={[-8, -5, 0]} intensity={6} color="#7c3aed" />
      <pointLight position={[8, 5, -5]}  intensity={5} color="#ff2d78" />
      <TorusKnot mouseRef={mouse} />
      <EffectComposer>
        <Bloom
          luminanceThreshold={0.15}
          luminanceSmoothing={0.9}
          intensity={2.5}
          blendFunction={BlendFunction.ADD}
        />
      </EffectComposer>
    </>
  )
}

const PROBLEMS = [
  { 
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>, 
    title: 'No Practical RL Sandbox', 
    desc: 'Researchers build agents in a vacuum without interactive testing environments.',
    accent: '#ff2d78' 
  },
  { 
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>, 
    title: 'High Deployment Barrier', 
    desc: 'Deploying RL models requires complex infra, custom APIs, and massive overhead.',
    accent: '#00d4ff' 
  },
  { 
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>, 
    title: 'Zero Monetization for Agents', 
    desc: 'Brilliant AI models gather dust on GitHub because there is no way to monetize them.',
    accent: '#ff2d78' 
  },
  { 
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>, 
    title: 'Fragmented Learning Ecosystem', 
    desc: 'Training, testing, competing, and monetizing all happen on entirely disconnected platforms.',
    accent: '#00d4ff' 
  },
]

export default function ImmersiveSection() {
  const mouse     = useMouse()
  const textRef   = useRef(null)
  const canvasRef = useRef(null)
  const cardsRef  = useRef(null)
  const { ref: inViewRef, inView } = useInView({ threshold: 0 })

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Problem Section Animations
      gsap.fromTo(textRef.current,
        { opacity: 0, x: -80 },
        { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: textRef.current, start: 'top 75%' } }
      )
      gsap.fromTo(canvasRef.current,
        { opacity: 0, scale: 0.88 },
        { opacity: 1, scale: 1, duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: canvasRef.current, start: 'top 75%' } }
      )
      gsap.fromTo(
        cardsRef.current.children,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, stagger: 0.15, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: cardsRef.current, start: 'top 85%' } }
      )


    })
    return () => ctx.revert()
  }, [])

  return (
    <section id="immersive" className="relative py-28 px-4 md:px-8 lg:px-16 overflow-hidden bg-grid">
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 70% 60% at 30% 50%, rgba(124,58,237,0.07) 0%, transparent 70%)',
      }} />

      <div className="max-w-7xl mx-auto">
        {/* Top Header */}
        <div className="text-center mb-16">
          <p className="section-eyebrow mb-3 uppercase tracking-widest" style={{ color: '#ff2d78' }}>Four critical gaps holding back AI developers today</p>
          <h2 className="font-syne font-extrabold text-4xl md:text-6xl text-white">
            The <span className="text-gradient">Problem</span>
          </h2>
        </div>

        {/* Problem Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-32">
          {/* Left — Problems */}
          <div ref={textRef} style={{ opacity: 0 }}>
            <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PROBLEMS.map((c, i) => (
                <div
                  key={i}
                  className="glass rounded-xl p-5 flex flex-col xl:flex-row items-start gap-4 group transition-all duration-300 relative overflow-hidden hover:bg-white/5"
                  style={{ opacity: 0, borderLeft: `4px solid ${c.accent}` }}
                  data-cursor="true"
                >
                  {/* Icon */}
                  <div className="flex-shrink-0 mt-0.5" style={{ color: c.accent }}>
                    {c.icon}
                  </div>
                  {/* Content */}
                  <div>
                    <h3 className="font-syne font-bold text-white text-[13px] md:text-sm mb-2 transition-colors duration-300">
                      {c.title}
                    </h3>
                    <p className="font-grotesk text-[11px] md:text-xs text-slate-400 leading-relaxed">{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — 3D Visual showing complexity */}
          <div
            ref={(el) => {
              canvasRef.current = el
              inViewRef.current = el
            }}
            className="relative h-[560px] rounded-3xl overflow-hidden glass"
            style={{ opacity: 0 }}
          >
            {/* Inner glow border */}
            <div className="absolute inset-0 rounded-3xl pointer-events-none z-10"
              style={{ boxShadow: 'inset 0 0 60px rgba(0,212,255,0.1)' }} />

            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 0, 8], fov: 55 }}
              gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.3 }}
              frameloop={inView ? 'always' : 'never'}
            >
              <Suspense fallback={null}>
                <SceneContents mouse={mouse} />
              </Suspense>
            </Canvas>

            {/* Label overlay */}
            <div className="absolute bottom-6 left-6 z-10 pointer-events-none">
              <span className="glass px-4 py-2 rounded-full text-xs font-grotesk font-semibold text-slate-300 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00d4ff] animate-pulse" />
                The Fragmented Core
              </span>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
