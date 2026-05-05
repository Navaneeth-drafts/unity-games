import { useRef, useEffect, useMemo } from 'react'
import FloatingOrbsCanvas from '../canvas/FloatingOrbsCanvas'

const SERVICES = [
  {
    icon: '⚡',
    title: 'Real-time 3D',
    desc: 'WebGL-powered experiences with React Three Fiber, custom shaders, and GPU-accelerated rendering.',
    color: '#7c3aed',
  },
  {
    icon: '🎬',
    title: 'Motion Design',
    desc: 'Micro-animations, scroll-driven storytelling, and frame-perfect transitions using GSAP.',
    color: '#00d4ff',
  },
  {
    icon: '🧬',
    title: 'Brand Systems',
    desc: 'Comprehensive design systems built for scale — tokens, components, and living documentation.',
    color: '#ff2d78',
  },
  {
    icon: '🌐',
    title: 'Immersive Web',
    desc: 'Next-generation websites that combine cutting-edge tech with breathtaking visual design.',
    color: '#a855f7',
  },
  {
    icon: '🤖',
    title: 'AI Interfaces',
    desc: 'Human-first interfaces for AI products — making complex systems feel magical and intuitive.',
    color: '#00d4ff',
  },
  {
    icon: '🎮',
    title: 'Interactive Campaigns',
    desc: 'Award-winning digital campaigns with game-like interaction models and viral mechanics.',
    color: '#7c3aed',
  },
]

// Frame-rate independent lerp
function lerp(start, end, factor) {
  return start + (end - start) * factor
}

export default function ServicesSection() {
  const sectionRef = useRef(null)
  const cardsRef   = useRef([])
  const bgRef      = useRef(null)

  // Motion state
  const state = useRef({
    scrollRaw   : 0,
    scrollLerped: 0,
    mouseX      : 0,
    mouseY      : 0,
    mouseXLerped: 0,
    mouseYLerped: 0
  })

  useEffect(() => {
    // ── Mouse tracking ────────────────────────────────────────────────────────
    const handleMouseMove = (e) => {
      // Normalize mouse to -1 .. 1
      state.current.mouseX = (e.clientX / window.innerWidth) * 2 - 1
      state.current.mouseY = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('mousemove', handleMouseMove)

    // ── Scroll tracking ───────────────────────────────────────────────────────
    const handleScroll = () => {
      const el = sectionRef.current
      if (!el) return
      
      const { top } = el.getBoundingClientRect()
      const scrollable = el.offsetHeight - window.innerHeight
      // Progress 0 to 1
      const p = Math.max(0, Math.min(1, -top / scrollable))
      state.current.scrollRaw = p
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    // ── Render loop (60fps DOM updates) ───────────────────────────────────────
    let rqId
    let lastTime = performance.now()

    const render = (time) => {
      const dt = (time - lastTime) / 1000
      lastTime = time

      // Exponential lerp based on dt (frame-rate independent)
      const scrollKeep = 1 - Math.pow(0.85, dt * 60)
      const mouseKeep  = 1 - Math.pow(0.88, dt * 60)

      const s = state.current
      s.scrollLerped = lerp(s.scrollLerped, s.scrollRaw, scrollKeep)
      s.mouseXLerped = lerp(s.mouseXLerped, s.mouseX, mouseKeep)
      s.mouseYLerped = lerp(s.mouseYLerped, s.mouseY, mouseKeep)

      // Active index based on continuous scroll progress (mapped across N-1 segments)
      const floatIndex = s.scrollLerped * (SERVICES.length - 1)

      cardsRef.current.forEach((card, i) => {
        if (!card) return

        // Dist from current viewing index
        // d > 0 means the card is "in the past" (above/behind)
        // d < 0 means the card is "in the future" (below/incoming)
        const d = floatIndex - i

        let zIndex  = 10 - i
        let scale   = 1
        let yPx     = 0
        let rotX    = 0
        let rotY    = 0
        let opacity = 0
        let blur    = 0

        if (d > 1) {
          // Way in the past (pushed completely out)
          opacity = 0
          scale = 0.8
          yPx = -100
        } 
        else if (d > 0) {
          // Outgoing card (being pushed out / backward)
          opacity = 1 - d            // Fades out
          scale   = 1 - (d * 0.1)    // Shrinks down to 0.9
          yPx     = -d * 60          // Moves slightly up
          blur    = d * 8            // Blurs slightly as it recedes
        } 
        else if (d > -1) {
          // Incoming card (moving into center)
          opacity = 1 + d            // 0 -> 1
          scale   = 0.9 + (1 + d) * 0.1 // 0.9 -> 1.0
          yPx     = -d * window.innerHeight * 0.5 // Comes from bottom 50vh -> 0
        }
        else {
          // Way in the future
          opacity = 0
          yPx = window.innerHeight * 0.5
        }

        // Apply mouse parallax ONLY to the active or near-active card to feel tactile
        const activityRaw = 1 - Math.abs(d)
        if (activityRaw > 0) {
          rotX = s.mouseYLerped * 8 * activityRaw
          rotY = s.mouseXLerped * 8 * activityRaw
        }

        // Apply DOM transforms manually for maximum performance
        card.style.transform = `translate3d(0, ${yPx}px, 0) scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg)`
        card.style.opacity = opacity
        card.style.zIndex = zIndex
        card.style.filter = blur > 0 ? `blur(${blur}px)` : 'none'
        
        // Hide completely if not visible to save render cost
        card.style.pointerEvents = (d > -0.2 && d < 0.2) ? 'auto' : 'none'
      })

      // Parallax the background title text subtly based on scroll
      if (bgRef.current) {
        bgRef.current.style.transform = `translate3d(0, ${-s.scrollLerped * 150}px, 0)`
        bgRef.current.style.opacity   = 1 - (s.scrollLerped * 0.5)
      }

      rqId = requestAnimationFrame(render)
    }
    
    rqId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(rqId)
    }
  }, [])

  return (
    <section 
      ref={sectionRef} 
      id="services" 
      style={{ height: '400vh', position: 'relative', marginTop: '10vh' }}
    >
      {/* Sticky viewport container */}
      <div 
        className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-center items-center"
        style={{ perspective: '1200px' }}
      >
        {/* 3D Orbs background — completely fixed inside the sticky container */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <FloatingOrbsCanvas />
        </div>
        
        {/* Subtle radial overlay for depth */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(124, 58, 237, 0.05) 0%, transparent 70%)',
          }}
        />

        {/* Big background typography tracking the scroll */}
        <div 
          ref={bgRef}
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden"
        >
          <h2 
            className="font-syne font-extrabold text-[12vw] text-white opacity-5 whitespace-nowrap tracking-tighter"
            style={{ transform: 'translateY(10%)' }}
          >
            CAPABILITIES
          </h2>
        </div>

        {/* Content Eyebrow header */}
        <div className="absolute top-[12%] left-0 right-0 text-center z-20 pointer-events-none">
          <p className="font-grotesk text-sm font-bold tracking-[0.2em] uppercase text-[#00d4ff] mb-2">
            What we do
          </p>
          <h2 className="font-syne font-extrabold text-3xl md:text-5xl text-white">
            Core <span className="text-gradient">Services</span>
          </h2>
        </div>

        {/* Stacked Cards Area */}
        <div className="relative w-full max-w-[500px] h-[360px] md:h-[400px] z-10 flex items-center justify-center mt-12 md:mt-0">
          {SERVICES.map((service, i) => (
            <div
              key={i}
              ref={el => cardsRef.current[i] = el}
              className="absolute inset-0 glass rounded-3xl p-8 md:p-10 flex flex-col shadow-2xl transition-shadow"
              style={{
                willChange: 'transform, opacity, filter',
                transformStyle: 'preserve-3d',
                border: `1px solid ${service.color}35`,
                background: `linear-gradient(145deg, rgba(20,20,30,0.4), rgba(10,10,15,0.7))`
              }}
            >
              {/* Inner ambient glow */}
              <div 
                className="absolute inset-0 rounded-3xl opacity-20 pointer-events-none"
                style={{ 
                  background: `radial-gradient(circle at 50% 0%, ${service.color}50 0%, transparent 60%)` 
                }}
              />

              {/* Icon Bubble */}
              <div
                className="text-4xl mb-6 w-16 h-16 rounded-2xl flex items-center justify-center relative shadow-lg"
                style={{
                  background: `${service.color}15`,
                  border: `1px solid ${service.color}40`,
                  boxShadow: `0 8px 32px ${service.color}25`
                }}
              >
                {service.icon}
              </div>

              {/* Content */}
              <div style={{ transform: 'translateZ(30px)' }}>
                <h3 className="font-syne font-bold text-2xl md:text-3xl text-white mb-3 tracking-tight">
                  {service.title}
                </h3>
                <p className="font-grotesk text-base md:text-lg text-slate-300 leading-relaxed max-w-[90%]">
                  {service.desc}
                </p>
              </div>
              
              {/* Card Footer Progress Indicator */}
              <div className="mt-auto flex items-center gap-3" style={{ transform: 'translateZ(20px)' }}>
                <div className="text-xs font-grotesk tracking-widest text-[#00d4ff] uppercase">
                  0{i + 1}
                </div>
                <div className="h-px bg-[#00d4ff] opacity-40 grow" />
                <div className="text-xs font-grotesk tracking-widest text-slate-500 uppercase">
                  0{SERVICES.length}
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
