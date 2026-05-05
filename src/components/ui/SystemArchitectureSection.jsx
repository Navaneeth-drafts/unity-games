import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const LAYERS = [
  {
    label: 'FRONTEND',
    color: '#00d4ff',
    techs: ['Next.js / React', 'Dashboard', 'Leaderboard', 'Replay Viewer', 'Marketplace']
  },
  {
    label: 'API GATEWAY',
    color: '#7c3aed',
    techs: ['FastAPI / Node.js', 'REST + WebSocket', 'Auth (Google OAuth)', 'Rate Limiting']
  },
  {
    label: 'CORE SERVICES',
    color: '#ff2d78',
    techs: ['Match Scheduler', 'Agent Registry', 'Payment Service', 'Leaderboard Engine']
  },
  {
    label: 'SIMULATION',
    color: '#f59e0b',
    techs: ['Unity Headless Containers', 'Match Orchestrator', 'Result Logger', 'ONNX Runtime']
  },
  {
    label: 'DATA LAYER',
    color: '#10b981',
    techs: ['PostgreSQL', 'Redis Queue', 'S3 Replay Storage']
  },
  {
    label: 'INFRASTRUCTURE',
    color: '#3b82f6',
    techs: ['Docker + Kubernetes', 'GPU Nodes', 'CI/CD', 'Auto Scaling']
  }
]

export default function SystemArchitectureSection() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const rowsRef = useRef(null)
  const footerRef = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Header Animation
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )
      
      // Rows Stagger Animation (Slide-in)
      if (rowsRef.current) {
        gsap.fromTo(rowsRef.current.children,
          { opacity: 0, x: -50 },
          { opacity: 1, x: 0, stagger: 0.15, duration: 0.8, ease: 'back.out(1.0)', scrollTrigger: { trigger: rowsRef.current, start: 'top 75%' } }
        )
      }

      // Footer Animation
      if (footerRef.current) {
        gsap.fromTo(footerRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, delay: 0.5, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: rowsRef.current, start: 'top 70%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="architecture" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden bg-transparent">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 50% 100%, rgba(124,58,237,0.05) 0%, transparent 60%)'
      }} />

      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div ref={headerRef} className="text-center mb-16">
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            System <span className="text-gradient">Architecture</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg">
            Robust and scalable microservices powering the platform
          </p>
        </div>

        {/* Stacked Horizontal Bars */}
        <div ref={rowsRef} className="flex flex-col gap-4 relative z-10">
          {LAYERS.map((layer, index) => (
            <div 
              key={layer.label}
              className="group relative rounded-xl overflow-hidden glass border transition-all duration-300 hover:scale-[1.01] hover:z-20 cursor-default"
              style={{ 
                borderColor: 'rgba(255,255,255,0.05)',
                background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)'
              }}
            >
              {/* Highlight Strip on the Left */}
              <div 
                className="absolute left-0 top-0 bottom-0 w-1 md:w-2 transition-all duration-300 group-hover:w-3"
                style={{ background: layer.color, boxShadow: `0 0 15px ${layer.color}` }}
              />

              {/* Hover Glow Effect */}
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ boxShadow: `inset 0 0 40px ${layer.color}15` }}
              />

              {/* Content Layout */}
              <div className="flex flex-col md:flex-row items-stretch min-h-[80px]">
                {/* Left: Label */}
                <div className="w-full md:w-56 lg:w-64 pl-6 md:pl-10 py-4 flex items-center border-b md:border-b-0 md:border-r border-white/5 bg-black/20">
                  <span 
                    className="font-syne font-bold tracking-widest text-sm md:text-base uppercase"
                    style={{ color: layer.color }}
                  >
                    {layer.label}
                  </span>
                </div>
                
                {/* Right: Technologies */}
                <div className="flex-1 px-4 md:px-8 py-4 flex flex-wrap items-center gap-2 md:gap-x-4 md:gap-y-3">
                  {layer.techs.map((tech, i) => (
                    <div key={tech} className="flex items-center">
                      <span className="font-grotesk text-sm md:text-base text-slate-300 group-hover:text-white transition-colors duration-300 whitespace-nowrap">
                        {tech}
                      </span>
                      {i < layer.techs.length - 1 && (
                        <span className="hidden md:inline-block ml-4 text-slate-600 select-none">•</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <div ref={footerRef} className="mt-16 text-center">
          <div className="inline-block py-2 px-6 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm shadow-[0_0_20px_rgba(0,0,0,0.5)]">
            <p className="font-mono text-sm tracking-wide text-slate-400">
              <span className="text-[#00d4ff]">↓ User Requests flow down</span>
              <span className="mx-4 text-slate-600">|</span>
              <span className="text-[#10b981]">↑ Results & Events flow up</span>
            </p>
          </div>
        </div>

      </div>
    </section>
  )
}
