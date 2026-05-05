/**
 * SmoothScroll.jsx
 * ─────────────────────────────────────────────────────────────
 * Lenis v1.x smooth scroll engine, properly wired to:
 *   • requestAnimationFrame (with correct cleanup)
 *   • GSAP ticker (for ScrollTrigger compatibility)
 *   • GSAP lagSmoothing(0) to prevent jank on tab switch
 *
 * Rules obeyed:
 *   • Does NOT modify any UI component
 *   • CSS issues fixed in index.css (not here)
 *   • Works alongside Tailwind layout as a transparent wrapper
 * ─────────────────────────────────────────────────────────────
 */
import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function SmoothScroll({ children }) {
  const lenisRef   = useRef(null)
  const tickerFn   = useRef(null)   // stable ref so cleanup removes the exact same fn

  useEffect(() => {
    // ── 1. Initialise Lenis ────────────────────────────────────
    const lenis = new Lenis({
      lerp: 0.10,           // slightly snappier than 0.08 → less frame-budget spent catching up
      smoothWheel: true,
      smoothTouch: false,
      infinite: false,
    })

    lenisRef.current = lenis

    // ── 2. GSAP ticker → stable named function so cleanup can remove it exactly
    tickerFn.current = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tickerFn.current)

    // Prevent GSAP from slowing its ticker after tab switching
    gsap.ticker.lagSmoothing(0)

    // ── 3. Tell ScrollTrigger to re-read scroll on every Lenis tick
    lenis.on('scroll', ScrollTrigger.update)

    // ── 4. Cleanup ─────────────────────────────────────────────
    return () => {
      gsap.ticker.remove(tickerFn.current)   // removes exact same fn — no leak
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      lenisRef.current  = null
      tickerFn.current  = null
    }
  }, [])

  return <>{children}</>
}

