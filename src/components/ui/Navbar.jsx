import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/* ── Nav link config ─────────────────────────────────────────────────── */
const LINKS = [
  { label: 'Platform', target: 'solution' },
  { label: 'Pipeline', target: 'immersive' },
  { label: 'Marketplace', target: 'agent-marketplace' },
]

/* ── Smooth scroll helper ────────────────────────────────────────────── */
function scrollToSection(e, targetId) {
  e.preventDefault()
  const el = document.getElementById(targetId)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function Navbar() {
  const { user } = useAuth()
  const navRef   = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    gsap.fromTo(
      navRef.current,
      { y: -80, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.5 }
    )
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between transition-all duration-500 ${
        scrolled ? 'glass shadow-lg shadow-black/30' : 'bg-transparent'
      }`}
    >
      {/* Logo */}
      <a
        href="#hero"
        onClick={(e) => scrollToSection(e, 'hero')}
        className="flex items-center gap-2 group"
        data-cursor="true"
      >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-400 flex items-center justify-center text-white font-syne font-extrabold text-xs glow-violet tracking-tight">
          SA
        </div>
        <span className="font-syne font-bold text-lg text-white hidden sm:block tracking-wide">
          String<span className="text-gradient">Arena</span>
        </span>
      </a>

      {/* Desktop Links */}
      <ul className="hidden md:flex items-center gap-8">
        {LINKS.map((link) => (
          <li key={link.label}>
            <a
              href={`#${link.target}`}
              onClick={(e) => scrollToSection(e, link.target)}
              className="font-grotesk text-sm font-medium text-slate-400 hover:text-white transition-colors duration-200 relative group"
              data-cursor="true"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300 group-hover:w-full" />
            </a>
          </li>
        ))}
      </ul>

      {/* Mobile hamburger */}
      <button
        className="md:hidden flex flex-col gap-1.5 p-2"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
        data-cursor="true"
      >
        <span className={`block w-5 h-px bg-white transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-[3.5px]' : ''}`} />
        <span className={`block w-5 h-px bg-white transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-[3.5px]' : ''}`} />
      </button>

      {user ? (
        <Link
          to="/app"
          className="btn-primary glow-violet text-sm hidden md:inline-flex"
          data-cursor="true"
        >
          Enter Arena
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>
      ) : (
        <Link
          to="/login"
          className="btn-primary glow-violet text-sm hidden md:inline-flex"
          data-cursor="true"
        >
          Enter Arena
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>
      )}

      {/* Mobile menu dropdown */}
      {mobileOpen && (
        <div
          className="absolute top-full left-0 right-0 glass px-6 py-6 flex flex-col gap-4 md:hidden"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={`#${link.target}`}
              onClick={(e) => { scrollToSection(e, link.target); setMobileOpen(false) }}
              className="font-grotesk text-sm font-medium text-slate-300 hover:text-white transition-colors"
              data-cursor="true"
            >
              {link.label}
            </a>
          ))}
          {user ? (
            <Link
              to="/app"
              onClick={() => setMobileOpen(false)}
              className="btn-primary glow-violet text-sm inline-flex w-fit"
              data-cursor="true"
            >
              Enter Arena
            </Link>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="btn-primary glow-violet text-sm inline-flex w-fit"
              data-cursor="true"
            >
              Enter Arena
            </Link>
          )}
        </div>
      )}
    </nav>
  )
}
