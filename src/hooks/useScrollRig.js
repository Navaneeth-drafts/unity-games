/**
 * useScrollRig.js — Single source of truth for all scroll-driven animations
 *
 * Provides:
 *   ref.current.raw    → raw scroll 0–1
 *   ref.current.lerped → damped scroll (lerped inside useFrame)
 *   range(start, end)  → maps lerped progress to 0–1 within a sub-range
 *   curve(start, end)  → smoothstep variant of range (ease in+out)
 *
 * Usage inside useFrame:
 *   const rig = useScrollRig()
 *   useFrame((_, delta) => {
 *     rig.tick(delta)              // update lerped value
 *     const intro = rig.range(0, 0.25)
 *     const deep  = rig.curve(0.5, 0.75)
 *   })
 */
import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'

export function useScrollRig() {
  const state = useRef({ raw: 0, lerped: 0, velocity: 0 })

  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      state.current.raw = max > 0 ? window.scrollY / max : 0
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /**
   * Call once at the top of your useFrame block.
   * delta: frame delta from useFrame — keeps lerp frame-rate independent.
   */
  const tick = useCallback((delta) => {
    const dt = Math.min(delta, 0.05) // cap delta to avoid post-tab-switch jumps
    // Exponential lerp: same feel regardless of frame rate
    state.current.lerped = THREE.MathUtils.lerp(
      state.current.lerped,
      state.current.raw,
      1 - Math.pow(0.04, dt * 60)   // 0.04 base = heavy damping / cinematic weight
    )
    state.current.velocity = state.current.raw - state.current.lerped
  }, [])

  /**
   * Map lerped progress within [start, end] → [0, 1], clamped.
   * Linear — use for positional lerps.
   */
  const range = useCallback((start, end) => {
    const p = state.current.lerped
    return Math.min(1, Math.max(0, (p - start) / (end - start)))
  }, [])

  /**
   * Smoothstep curve within [start, end] → [0, 1].
   * Use for scale, opacity, FOV — anything that needs ease-in + ease-out.
   */
  const curve = useCallback((start, end) => {
    const t = range(start, end)
    return t * t * (3 - 2 * t)
  }, [range])

  /**
   * Sine wave eased (slow start, overshoot feel) within [start, end].
   * Use for dramatic entrances.
   */
  const sine = useCallback((start, end) => {
    const t = range(start, end)
    return Math.sin(t * Math.PI * 0.5)
  }, [range])

  const getVelocity = useCallback(() => Math.abs(state.current.velocity), [])

  return { state, tick, range, curve, sine, getVelocity }
}
