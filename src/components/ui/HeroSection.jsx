import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/* ── Smooth scroll helper (works with Lenis) ────────────────────────── */
function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function HeroSection() {
  const { user } = useAuth()
  const sectionRef = useRef(null)
  const headRef    = useRef(null)
  const subRef     = useRef(null)
  const ctaRef     = useRef(null)
  const featuresRef = useRef(null)
  const badgeRef   = useRef(null)
  const scrollRef  = useRef(null)
  const ringRef    = useRef(null)
  const gridRef    = useRef(null)
  const orbsRef    = useRef([])
  const mouseRef   = useRef({ x: 0, y: 0, lx: 0, ly: 0 })
  const rafRef     = useRef(null)

  /* ── Entrance timeline ─────────────────────────────────────────────── */
  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.4 })

    tl.fromTo(ringRef.current,
      { opacity: 0, scale: 0.6 },
      { opacity: 1, scale: 1, duration: 1.6, ease: 'expo.out' }
    )
    .fromTo(badgeRef.current,
      { opacity: 0, y: 18, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.7 },
      '-=1.0'
    )
    .fromTo(headRef.current,
      { opacity: 0, y: 55 },
      { opacity: 1, y: 0, duration: 1, ease: 'expo.out' },
      '-=0.5'
    )
    .fromTo(subRef.current,
      { opacity: 0, y: 25 },
      { opacity: 1, y: 0, duration: 0.8 },
      '-=0.6'
    )
    .fromTo(ctaRef.current,
      { opacity: 0, y: 20, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.7 },
      '-=0.5'
    )
    .fromTo(featuresRef.current.children,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, stagger: 0.1, duration: 0.6 },
      '-=0.4'
    )
    .fromTo(scrollRef.current,
      { opacity: 0, y: 10 },
      { opacity: 0.6, y: 0, duration: 0.8 },
      '-=0.3'
    )

    // Floating orbs staggered
    orbsRef.current.forEach((orb, i) => {
      if (!orb) return
      gsap.fromTo(orb,
        { opacity: 0, scale: 0 },
        { opacity: 1, scale: 1, duration: 1.4, ease: 'elastic.out(1, 0.6)', delay: 0.8 + i * 0.15 }
      )
    })
  }, [])

  /* ── Mouse parallax RAF ────────────────────────────────────────────── */
  useEffect(() => {
    const onMouse = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('mousemove', onMouse, { passive: true })

    const tick = () => {
      const m = mouseRef.current
      m.lx += (m.x - m.lx) * 0.04
      m.ly += (m.y - m.ly) * 0.04

      // Ring parallax
      if (ringRef.current) {
        ringRef.current.style.transform =
          `translate(-50%, -50%) translate(${m.lx * -12}px, ${m.ly * 10}px) scale(1)`
      }

      // Grid parallax
      if (gridRef.current) {
        gridRef.current.style.transform =
          `translate(${m.lx * -6}px, ${m.ly * 5}px) rotateX(60deg)`
      }

      // Floating orbs parallax (each at different speed)
      orbsRef.current.forEach((orb, i) => {
        if (!orb) return
        const speed = 8 + i * 5
        orb.style.transform =
          `translate(${m.lx * speed}px, ${m.ly * -speed}px)`
      })

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMouse)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative w-full flex items-center justify-center"
      style={{ height: '100vh', overflow: 'hidden' }}
    >
      {/* ── Deep background gradients ── */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `
          radial-gradient(ellipse 80% 60% at 50% 45%, rgba(124,58,237,0.08) 0%, transparent 60%),
          radial-gradient(ellipse 60% 50% at 30% 70%, rgba(0,212,255,0.05) 0%, transparent 60%),
          radial-gradient(ellipse 50% 40% at 75% 30%, rgba(255,45,120,0.04) 0%, transparent 60%)
        `,
        zIndex: 2,
      }} />

      {/* ── Energy Ring / Halo ── */}
      <div
        ref={ringRef}
        className="absolute pointer-events-none"
        style={{
          top: '48%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'min(65vw, 700px)', height: 'min(65vw, 700px)',
          borderRadius: '50%',
          border: '1px solid rgba(0,212,255,0.12)',
          boxShadow: `
            0 0 80px rgba(0,212,255,0.08),
            0 0 160px rgba(124,58,237,0.06),
            inset 0 0 80px rgba(0,212,255,0.04),
            inset 0 0 160px rgba(124,58,237,0.03)
          `,
          opacity: 0,
          zIndex: 3,
        }}
      >
        {/* Inner ring */}
        <div className="absolute inset-[15%] rounded-full" style={{
          border: '1px solid rgba(124,58,237,0.08)',
          boxShadow: 'inset 0 0 60px rgba(124,58,237,0.04)',
        }} />
        {/* Second inner ring */}
        <div className="absolute inset-[35%] rounded-full" style={{
          border: '1px solid rgba(0,212,255,0.06)',
        }} />
        {/* Pulsing center dot */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full animate-pulse" style={{
          background: '#00d4ff',
          boxShadow: '0 0 20px rgba(0,212,255,0.5), 0 0 60px rgba(0,212,255,0.2)',
        }} />
      </div>

      {/* ── Floating orbs ── */}
      {[
        { top: '18%', left: '12%', w: 6, color: '#7c3aed', blur: 30 },
        { top: '72%', left: '80%', w: 8, color: '#00d4ff', blur: 40 },
        { top: '25%', left: '78%', w: 5, color: '#ff2d78', blur: 25 },
        { top: '68%', left: '15%', w: 4, color: '#a855f7', blur: 20 },
        { top: '40%', left: '88%', w: 3, color: '#00d4ff', blur: 18 },
        { top: '82%', left: '50%', w: 5, color: '#7c3aed', blur: 22 },
      ].map((orb, i) => (
        <div
          key={i}
          ref={el => { orbsRef.current[i] = el }}
          className="absolute pointer-events-none"
          style={{
            top: orb.top, left: orb.left,
            width: orb.w, height: orb.w,
            borderRadius: '50%',
            background: orb.color,
            boxShadow: `0 0 ${orb.blur}px ${orb.color}, 0 0 ${orb.blur * 2}px ${orb.color}40`,
            opacity: 0,
            zIndex: 4,
          }}
        />
      ))}

      {/* ── Bottom grid / wave ── */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height: '35vh', zIndex: 2, overflow: 'hidden' }}>
        <div
          ref={gridRef}
          className="absolute w-[120%] left-[-10%] bottom-[-20%]"
          style={{
            height: '200%',
            transform: 'rotateX(60deg)',
            transformOrigin: 'center bottom',
            backgroundImage: `
              linear-gradient(rgba(0,212,255,0.06) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,212,255,0.06) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 70%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 70%)',
          }}
        />
        {/* Horizon glow line */}
        <div className="absolute bottom-[32%] left-0 right-0 h-px" style={{
          background: 'linear-gradient(90deg, transparent 5%, rgba(0,212,255,0.15) 50%, transparent 95%)',
        }} />
      </div>

      {/* ── Vignette ── */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at center, transparent 35%, #050510 100%)',
        zIndex: 5,
      }} />

      {/* ── Scan lines ── */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
        zIndex: 6,
      }} />

      {/* ══════════════ CONTENT ══════════════ */}
      <div className="relative text-center px-4 max-w-5xl mx-auto select-none" style={{ zIndex: 10 }}>

        {/* Badge */}
        <div
          ref={badgeRef}
          className="inline-flex items-center gap-2.5 rounded-full px-5 py-2 mb-8 pointer-events-auto"
          style={{
            background: 'rgba(255,255,255,0.03)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.06)',
            opacity: 0,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-pulse" style={{
            boxShadow: '0 0 8px rgba(0,212,255,0.6)',
          }} />
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#00d4ff]">
            The Arena is Open
          </span>
        </div>

        {/* Title Group */}
        <div ref={headRef} style={{ opacity: 0 }} className="mb-6">
          <h1
            className="font-syne font-extrabold leading-[1.1] text-white mb-2 text-4xl md:text-5xl lg:text-6xl"
            style={{
              letterSpacing: '-0.02em'
            }}
          >
            Build AI Agents.{' '}
            <span style={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #7c3aed 45%, #ff2d78 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              filter: 'drop-shadow(0 0 30px rgba(0,212,255,0.35)) drop-shadow(0 0 60px rgba(124,58,237,0.2))',
            }}>Watch Them Compete.</span>{' '}
            Earn Rewards.
          </h1>
        </div>

        {/* Subtitle */}
        <p
          ref={subRef}
          className="font-grotesk leading-relaxed max-w-2xl mx-auto mb-10 font-medium text-base md:text-lg"
          style={{
            color: 'rgba(190,210,240,0.9)',
            opacity: 0,
          }}
        >
          Create or buy AI agents, enter real-time competitions, and win rewards in a live gaming arena.
        </p>

        {/* CTA Buttons */}
        <div
          ref={ctaRef}
          className="flex items-center justify-center gap-4 flex-wrap pointer-events-auto"
          style={{ opacity: 0 }}
        >
          {/* Primary CTA — conditional based on auth */}
          {user ? (
            <Link
              to="/app"
              className="btn-primary glow-violet group"
              data-cursor="true"
            >
              Enter Arena
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          ) : (
            <Link
              to="/login"
              className="btn-primary glow-violet group"
              data-cursor="true"
            >
              Enter Arena
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          )}

          {/* Secondary CTA */}
          <button
            onClick={() => scrollToId('journey')}
            className="btn-outline group"
            data-cursor="true"
          >
            Watch Live Match
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
              className="transition-transform duration-300 group-hover:scale-110"
            >
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </button>
        </div>

        {/* Feature Cards */}
        <div ref={featuresRef} className="flex flex-wrap justify-center gap-3 md:gap-5 mt-10 pointer-events-auto">
          {['RL-Powered', 'Arcade Games', 'Prize Pools', 'AI Marketplace'].map((feature, i) => (
            <div key={feature} className="glass px-5 py-3 rounded-xl border border-white/10 hover:border-[#00d4ff]/40 transition-colors duration-300" style={{ opacity: 0, background: 'rgba(255,255,255,0.02)' }}>
              <span className="font-syne font-bold text-sm text-white/90 tracking-wide">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Scroll indicator ── */}
      <div
        ref={scrollRef}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ opacity: 0, zIndex: 10 }}
      >
        <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-slate-500">
          Scroll to explore
        </span>
        <div className="w-5 h-8 rounded-full flex items-start justify-center p-1.5" style={{
          border: '1px solid rgba(255,255,255,0.12)',
        }}>
          <div className="w-1 h-2 rounded-full bg-[#00d4ff] animate-bounce" style={{
            boxShadow: '0 0 6px rgba(0,212,255,0.5)',
          }} />
        </div>
      </div>

      {/* ── Corner HUD decorations ── */}
      {/* Top-left */}
      <div className="absolute top-6 left-6 pointer-events-none hidden md:block" style={{ zIndex: 10 }}>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1 h-1 rounded-full bg-[#00d4ff]" />
          <div className="w-12 h-px bg-[#00d4ff] opacity-20" />
        </div>
        <span className="font-mono text-[8px] tracking-[0.3em] uppercase text-slate-600">SYS.STRINGARENA.v1</span>
      </div>
      {/* Top-right */}
      <div className="absolute top-6 right-6 pointer-events-none hidden md:block text-right" style={{ zIndex: 10 }}>
        <div className="flex items-center gap-2 justify-end mb-1">
          <div className="w-12 h-px bg-[#7c3aed] opacity-20" />
          <div className="w-1 h-1 rounded-full bg-[#7c3aed]" />
        </div>
        <span className="font-mono text-[8px] tracking-[0.3em] uppercase text-slate-600">RENDER.ACTIVE</span>
      </div>
      {/* Bottom-left */}
      <div className="absolute bottom-6 left-6 pointer-events-none hidden md:block" style={{ zIndex: 10 }}>
        <span className="font-mono text-[8px] tracking-[0.25em] uppercase text-slate-700">LAT 28.6139 · LON 77.2090</span>
      </div>
    </section>
  )
}
