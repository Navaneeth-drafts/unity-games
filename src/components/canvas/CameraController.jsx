/**
 * CameraController.jsx — Cinematic camera with 4 scroll-driven phases.
 *
 * Phase 0 (0.00–0.25) · Genesis   — Camera far back (z=12), slow approach
 * Phase 1 (0.25–0.50) · Tunnel    — Aggressive dolly forward (z → -3), FOV widens to 95°
 * Phase 2 (0.50–0.75) · Deep      — Lateral drift, slight descent into the deep world
 * Phase 3 (0.75–1.00) · Ascension — Pulls back and rises, FOV narrows
 *
 * ═══════════════════════════════════════════════════════════════
 * ALL MOVEMENT IS TARGET-BASED:
 *   1. Compute target values from scroll section weights
 *   2. Lerp current → target every frame (frame-rate independent)
 *   3. Never assign directly to camera.position
 *   4. Mouse parallax layered on top of scroll-driven target
 * ═══════════════════════════════════════════════════════════════
 */
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useMouse } from '../../hooks/useMouse'

// Pre-allocated objects to avoid per-frame GC pressure
const _lookTarget = new THREE.Vector3()

export default function CameraController({ rig }) {
  const { camera } = useThree()
  const mouse       = useMouse()

  // 1. HERO SECTION INTRO ZOOM
  const entryZ = useRef(25)
  const entryFOV = useRef(110)

  useFrame((state, delta) => {
    // ── Advance rig lerp (called ONCE per frame here — not in child components)
    rig.tick(delta)

    const t = state.clock.elapsedTime

    // ── Section weights (smoothstep — ease in+out on every transition) ────────
    const intro  = rig.curve(0.00, 0.25)
    const tunnel = rig.curve(0.25, 0.50)
    const deep   = rig.curve(0.50, 0.75)
    const outro  = rig.curve(0.75, 1.00)

    // ══ ① TARGET POSITION ════════════════════════════════════════════════════
    //
    //  Intro  (0→0.25) : z=12 → 9    Slow creep, fog still thick
    //  Tunnel (0.25→.5): z=9  → -3   Aggressive dolly — flythrough momentum
    //  Deep   (0.5→.75): z=-3         Lateral arc swing — exploring the world
    //  Outro  (0.75→1) : z=-3 → 7    Pull back and rise — godlike overview

    // ── WOW MOMENT / HERO INTRO ──────────────────────────────────────────────
    // Independent of scroll, quickly push camera into position on load
    entryZ.current = THREE.MathUtils.lerp(entryZ.current, 0, 1 - Math.pow(0.92, delta * 60))
    entryFOV.current = THREE.MathUtils.lerp(entryFOV.current, 0, 1 - Math.pow(0.95, delta * 60))

    const targetZ = 12 - intro * 3 - tunnel * 12 - deep * 6 + outro * 16 + entryZ.current

    // Y: descent into deep world → rise for outro
    const targetY = -deep * 2.0 + outro * 5.5

    // X: graceful arc through deep phase (sin wave = enters left, exits right)
    //    Mouse parallax layered on top — subtle
    const lateralArc  = Math.sin(deep * Math.PI) * 2.8
    const mouseX      = mouse.current.x * 1.0
    const targetX     = lateralArc + mouseX

    // ══ ② FOV — DOLLY ZOOM ═══════════════════════════════════════════════════
    //  70°: intro (normal telephoto)
    //  95°: peak tunnel (extreme wide amplifies speed)
    //  80°: deep (exploratory, medium)
    //  62°: outro (narrow, revealling, cinematic)
    const targetFOV = 70 + tunnel * 25 - deep * 15 - outro * 8 + entryFOV.current

    // ══ ③ FRAME-RATE-INDEPENDENT EXPONENTIAL LERP ════════════════════════════
    // `1 - Math.pow(keep, delta * 60)` is the correct formula:
    //   At 60fps: 1 - 0.96^1.0 = 0.04   (same visual as direct 0.04)
    //   At 30fps: 1 - 0.96^2.0 = 0.078  (double per frame, half frames = same)
    //   At 120fps: 1 - 0.96^0.5 = 0.020 (half per frame, double frames = same)

    const POS_KEEP = 1 - Math.pow(0.960, delta * 60)  // 4%/frame — Z heavy
    const FOV_KEEP = 1 - Math.pow(0.970, delta * 60)  // 3%/frame — FOV cinematic
    const ROT_KEEP = 1 - Math.pow(0.930, delta * 60)  // 7%/frame — roll responsive

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX + mouse.current.x * 0.4, POS_KEEP)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY + mouse.current.y * 0.35, POS_KEEP)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, POS_KEEP)

    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFOV, FOV_KEEP)
    camera.updateProjectionMatrix()

    // ══ ④ LOOK-AT — organic tracking target ══════════════════════════════════
    // Look ahead + slightly toward center (not dead-straight, avoids robotic feel)
    // During tunnel: look further ahead (z - 12) to feel speed
    // During deep: converge toward center of deep scene
    const lookAheadZ = camera.position.z - 8 - tunnel * 4 + deep * 6

    _lookTarget.set(
      camera.position.x * (0.18 + deep * 0.1),  // gently track X
      camera.position.y * (0.18 + deep * 0.1),  // gently track Y
      lookAheadZ
    )
    camera.lookAt(_lookTarget)

    // ══ ⑤ SUBTLE ROLL — adds realism, tied to mouse X ════════════════════════
    // After lookAt, re-apply roll manually (lookAt resets roll)
    
    // WOW MOMENT: Barrel Roll removed to prevent screen shaking
    const tunnelRoll = 0
    const targetRollZ = mouse.current.x * 0.03 + tunnelRoll
    camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, targetRollZ, ROT_KEEP)
  })

  return null
}
