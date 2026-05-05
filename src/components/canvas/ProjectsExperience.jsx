/**
 * ProjectsExperience.jsx — 3-world push-through cinematic 3D scene
 *
 * ═══════════════════════════════════════════════════════════════
 * WORLD LAYOUT (Z-axis depth):
 *   Roleplay    → z = 0   (camera starts at z=8, approaches)
 *   Exploration → z = -10
 *   Simulation  → z = -20 (camera arrives at z=-25)
 *
 * CAMERA TRAVEL:
 *   progress 0 → 1 maps camera.z from +8 → -25 (33 unit depth journey)
 *
 * PUSH-THROUGH MECHANISM:
 *   Each world has a "presence" value = 1 - abs(camDist) / threshold
 *   - Presence rises as camera approaches → objects scale up + appear
 *   - Presence peaks when camera arrives → full immersion
 *   - Presence falls as camera recedes → objects scale down + disappear
 *   This creates the "flying through panels in space" feel.
 *
 * PER-WORLD BEHAVIOR:
 *   Roleplay    — Dynamic, energetic. Strong mouse parallax. Fast rotation.
 *   Exploration — Vast, calm. Slow float. Wide-spread. Gentle mouse.
 *   Simulation  — Structured. 6×4 grid wave. Synchronized. Minimal mouse.
 * ═══════════════════════════════════════════════════════════════
 */
import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import { useMouse } from '../../hooks/useMouse'

// ─── Frame-rate-independent lerp ─────────────────────────────────────────────
// Formula: 1 - Math.pow(keep, delta * 60)
// At 60fps: keep^1 = linear. At 120fps: keep^0.5 per frame. Same visual speed.
const K = {
  ULTRA:  dt => 1 - Math.pow(0.968, dt * 60),
  HEAVY:  dt => 1 - Math.pow(0.948, dt * 60),
  SMOOTH: dt => 1 - Math.pow(0.918, dt * 60),
  MEDIUM: dt => 1 - Math.pow(0.878, dt * 60),
  SNAPPY: dt => 1 - Math.pow(0.798, dt * 60),
}

// World depth positions
const W = {
  ROLEPLAY:    { z: 0,   fov: 76, bgColor: new THREE.Color('#080112') },
  EXPLORATION: { z: -10, fov: 92, bgColor: new THREE.Color('#01091a') },
  SIMULATION:  { z: -20, fov: 64, bgColor: new THREE.Color('#00040f') },
}

// Camera Z at scroll progress p:  cameraZ = 8 - p * 33
function toCameraZ(p) { return 8 - p * 33 }

// World presence: how "occupied" a given world is based on camera distance
// Returns 0 (far away) → 1 (camera is right there)
function worldPresence(cameraZ, worldZ, radius = 8) {
  return Math.max(0, 1 - Math.abs(cameraZ - worldZ) / radius)
}

// re-usable geometry factory
function makeGeo(type, args) {
  if (type === 'icosahedron') return new THREE.IcosahedronGeometry(...args)
  if (type === 'octahedron')  return new THREE.OctahedronGeometry(...args)
  if (type === 'torus')       return new THREE.TorusGeometry(...args)
  return new THREE.IcosahedronGeometry(1, 0)
}

// ─────────────────────────────────────────────────────────────────────────────
// CAMERA CONTROLLER
// ─────────────────────────────────────────────────────────────────────────────

function CameraController({ scroll, mouse }) {
  const { camera } = useThree()

  // Damped current values
  const curZ   = useRef(8)
  const curX   = useRef(0)
  const curY   = useRef(0)
  const curFOV = useRef(76)

  useFrame((state, delta) => {
    // ── Advance the lerped scroll value ──────────────────────────────────────
    scroll.current.lerped = THREE.MathUtils.lerp(
      scroll.current.lerped,
      scroll.current.raw,
      K.HEAVY(delta)
    )
    const p = scroll.current.lerped
    const t = state.clock.elapsedTime

    // ── Target camera Z ───────────────────────────────────────────────────────
    const targetZ = toCameraZ(p)

    // ── World presence at target position ─────────────────────────────────────
    const pR = worldPresence(targetZ, W.ROLEPLAY.z)
    const pE = worldPresence(targetZ, W.EXPLORATION.z)
    const pS = worldPresence(targetZ, W.SIMULATION.z)
    const pSum = Math.max(0.001, pR + pE + pS)

    // ── X/Y target — BLENDED per-world behavior ───────────────────────────────
    // Roleplay: dynamic, reactive, time-driven wobble + strong mouse
    const rx = Math.sin(t * 0.38) * 0.55 + mouse.current.x * 2.2
    const ry = Math.sin(t * 0.27 + 0.9) * 0.40 + mouse.current.y * 1.8

    // Exploration: slow graceful float + gentle mouse
    const ex = Math.sin(t * 0.095) * 2.2 + mouse.current.x * 0.5
    const ey = Math.cos(t * 0.075 + 1.1) * 1.4 + mouse.current.y * 0.4

    // Simulation: near-static, minimal mouse (observer doesn't disturb the sim)
    const sx = mouse.current.x * 0.12
    const sy = mouse.current.y * 0.10

    const targetX = (rx * pR + ex * pE + sx * pS) / pSum
    const targetY = (ry * pR + ey * pE + sy * pS) / pSum

    // ── FOV — blended per-world ───────────────────────────────────────────────
    const targetFOV = (W.ROLEPLAY.fov * pR + W.EXPLORATION.fov * pE + W.SIMULATION.fov * pS) / pSum

    // ── Apply all damped lerps ─────────────────────────────────────────────────
    // Z: ultra-heavy → cinematic travel feel
    curZ.current   = THREE.MathUtils.lerp(curZ.current,   targetZ,   K.ULTRA(delta))
    curX.current   = THREE.MathUtils.lerp(curX.current,   targetX,   K.HEAVY(delta))
    curY.current   = THREE.MathUtils.lerp(curY.current,   targetY,   K.HEAVY(delta))
    curFOV.current = THREE.MathUtils.lerp(curFOV.current, targetFOV, K.SMOOTH(delta))

    camera.position.set(curX.current, curY.current, curZ.current)
    camera.fov = curFOV.current
    camera.updateProjectionMatrix()

    // ── Look-at: slightly ahead in Z, gently tracks X/Y ─────────────────────
    camera.lookAt(
      curX.current * 0.18,
      curY.current * 0.18,
      curZ.current - 9
    )

    // ── Subtle roll — follows mouse X (after lookAt to preserve it) ──────────
    camera.rotation.z = THREE.MathUtils.lerp(
      camera.rotation.z,
      mouse.current.x * 0.022,
      K.SMOOTH(delta)
    )
  })

  return null
}

// ─────────────────────────────────────────────────────────────────────────────
// ENVIRONMENT CONTROLLER (bg color, fog, per-world lighting)
// ─────────────────────────────────────────────────────────────────────────────

function EnvironmentController({ scroll }) {
  const lR1 = useRef()   // Roleplay: violet
  const lR2 = useRef()   // Roleplay: pink
  const lE  = useRef()   // Exploration: cyan
  const lS  = useRef()   // Simulation: cold white
  const amb = useRef()

  useFrame((state, delta) => {
    const p = scroll.current.lerped
    const cZ = toCameraZ(p)

    const pR = worldPresence(cZ, W.ROLEPLAY.z)
    const pE = worldPresence(cZ, W.EXPLORATION.z)
    const pS = worldPresence(cZ, W.SIMULATION.z)

    // ── Dynamic lights per world ──────────────────────────────────────────────
    if (lR1.current) lR1.current.intensity = THREE.MathUtils.lerp(lR1.current.intensity, 7 * pR, K.SMOOTH(delta))
    if (lR2.current) lR2.current.intensity = THREE.MathUtils.lerp(lR2.current.intensity, 5 * pR, K.SMOOTH(delta))
    if (lE.current)  lE.current.intensity  = THREE.MathUtils.lerp(lE.current.intensity,  6 * pE, K.SMOOTH(delta))
    if (lS.current)  lS.current.intensity  = THREE.MathUtils.lerp(lS.current.intensity,  5 * pS, K.SMOOTH(delta))
    if (amb.current) amb.current.intensity = THREE.MathUtils.lerp(amb.current.intensity,  0.04 + pS * 0.14, K.SMOOTH(delta))

    // ── Background color blend ────────────────────────────────────────────────
    if (state.scene.background?.isColor) {
      const pSum = Math.max(0.001, pR + pE + pS)
      const target = W.ROLEPLAY.bgColor.clone()
        .lerp(W.EXPLORATION.bgColor, pE / pSum)
        .lerp(W.SIMULATION.bgColor,  pS / pSum)
      state.scene.background.lerp(target, K.SMOOTH(delta))
    }

    // ── Fog: thinner during Exploration (feels vast), thicker at extremes ─────
    if (state.scene.fog) {
      const near = 8 + pE * 18
      const far  = 52 + pE * 30
      state.scene.fog.near = THREE.MathUtils.lerp(state.scene.fog.near, near, K.MEDIUM(delta))
      state.scene.fog.far  = THREE.MathUtils.lerp(state.scene.fog.far,  far,  K.MEDIUM(delta))
    }
  })

  return (
    <>
      <ambientLight ref={amb} intensity={0.04} />
      {/* Roleplay: violet key + pink accent */}
      <pointLight ref={lR1} position={[-6, 6, 6]}   intensity={0} color="#7c3aed" />
      <pointLight ref={lR2} position={[6, -4, 3]}   intensity={0} color="#ff2d78" />
      {/* Exploration: wide cyan fill */}
      <pointLight ref={lE}  position={[0, 10, -12]} intensity={0} color="#00d4ff" />
      {/* Simulation: cold structured light */}
      <pointLight ref={lS}  position={[0, 8, -22]}  intensity={0} color="#a0d4ff" />
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// WORLD 1: ROLEPLAY — Dynamic, energetic, strong mouse parallax
// ─────────────────────────────────────────────────────────────────────────────

const ROLEPLAY_DEFS = [
  { home: [-3.5,  1.5,  0.5], type: 'icosahedron', args: [1.5, 1],           color: '#7c3aed', rhythm: 1.85, phase: 0.0 },
  { home: [ 4.2, -1.2, -0.5], type: 'torus',       args: [1.3, 0.40, 10, 40], color: '#ff2d78', rhythm: 1.40, phase: 1.2 },
  { home: [-2.2, -2.8, -1.5], type: 'octahedron',  args: [1.8, 0],           color: '#00d4ff', rhythm: 2.10, phase: 2.1 },
  { home: [ 3.8,  3.2, -1.0], type: 'icosahedron', args: [1.2, 0],           color: '#a855f7', rhythm: 1.60, phase: 3.4 },
  { home: [ 0.5,  0.0, -3.8], type: 'torus',       args: [1.0, 0.30, 8, 36],  color: '#7c3aed', rhythm: 2.25, phase: 4.7 },
]

function RoleplayWorld({ scroll, mouse }) {
  return (
    <group position={[0, 0, W.ROLEPLAY.z]}>
      {ROLEPLAY_DEFS.map((d, i) => (
        <RoleplayObject key={i} {...d} scroll={scroll} mouse={mouse} />
      ))}
      {/* Spinning halos — add energy around the scene */}
      <SpinningHalo color="#7c3aed" r={4.6}  speed={+0.42}  tiltX={0.7} tiltY={0.2} />
      <SpinningHalo color="#ff2d78" r={3.2}  speed={-0.31}  tiltX={1.2} tiltY={0.5} />
      <SpinningHalo color="#00d4ff" r={5.9}  speed={+0.19}  tiltX={0.3} tiltY={1.0} />
    </group>
  )
}

function RoleplayObject({ home, type, args, color, rhythm, phase, scroll, mouse }) {
  const ref      = useRef()
  const geo      = useMemo(() => makeGeo(type, args), [type, ...args])
  const curPos   = useRef(new THREE.Vector3(...home))
  const curScale = useRef(0.001)
  const rotX     = useRef(Math.random() * Math.PI * 2)
  const rotY     = useRef(Math.random() * Math.PI * 2)

  useFrame((state, delta) => {
    if (!ref.current) return
    const t  = state.clock.elapsedTime
    const p  = scroll.current.lerped
    const cZ = toCameraZ(p)

    // Presence (push-through)
    const presence = worldPresence(cZ, W.ROLEPLAY.z, 9)

    // ── ① SCROLL TARGET — home + strong parallax offset ──────────────────────
    // Roleplay objects shift dramatically with BOTH time waves AND mouse input
    const tx = home[0] + Math.sin(t * 0.52 + phase) * 0.85    + mouse.current.x * 2.2
    const ty = home[1] + Math.cos(t * 0.38 + phase * 0.9) * 0.65 + mouse.current.y * 1.8
    const tz = home[2] + Math.sin(t * 0.30 + phase * 0.6) * 0.45

    // ── ② DAMPED LERP — heavy for X/Y (reactive), ultra for Z (cinematic) ────
    curPos.current.x = THREE.MathUtils.lerp(curPos.current.x, tx, K.HEAVY(delta))
    curPos.current.y = THREE.MathUtils.lerp(curPos.current.y, ty, K.HEAVY(delta))
    curPos.current.z = THREE.MathUtils.lerp(curPos.current.z, tz, K.ULTRA(delta))

    // ── ③ ORGANIC FLOAT layered on top ───────────────────────────────────────
    const fY = Math.sin(t * 0.68 + phase) * 0.38
    const fX = Math.cos(t * 0.51 + phase * 1.3) * 0.24

    ref.current.position.set(
      curPos.current.x + fX,
      curPos.current.y + fY,
      curPos.current.z
    )

    // ── ⑤ ROTATION — fast additive drift, spins harder during scroll ─────────
    const rate = rhythm * 0.012 * (delta * 60 / 60)
    rotX.current += rate * 0.65
    rotY.current += rate * 1.00
    ref.current.rotation.set(rotX.current, rotY.current, 0)

    // ── ⑥ SCALE — push-through: scales from 0 → 1 → 0 as camera passes ───────
    const targetScale = Math.max(0.001, presence)
    curScale.current  = THREE.MathUtils.lerp(curScale.current, targetScale, K.MEDIUM(delta))
    const breathe     = 1 + Math.sin(t * 0.72 + phase) * 0.024
    ref.current.scale.setScalar(Math.max(0.001, curScale.current * breathe))
  })

  return (
    <mesh ref={ref} geometry={geo}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.82}
        wireframe transparent opacity={0.85} />
    </mesh>
  )
}

function SpinningHalo({ color, r, speed, tiltX, tiltY }) {
  const ref  = useRef()
  const rotZ = useRef(0)
  useFrame((_, delta) => {
    rotZ.current += speed * 0.013 * (delta * 60 / 60)
    if (ref.current) {
      ref.current.rotation.x = tiltX
      ref.current.rotation.y = tiltY
      ref.current.rotation.z = rotZ.current
    }
  })
  return (
    <mesh ref={ref}>
      <torusGeometry args={[r, 0.014, 8, 100]} />
      <meshBasicMaterial color={color} transparent opacity={0.32} depthWrite={false} />
    </mesh>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// WORLD 2: EXPLORATION — Vast, floating, calm. Wide spread. Gentle mouse.
// ─────────────────────────────────────────────────────────────────────────────

const EXPLORATION_DEFS = [
  { home: [-14,  6, -2], type: 'icosahedron', args: [4.5, 1], color: '#00d4ff', pace: 0.15, phase: 0.0 },
  { home: [ 16, -5, -4], type: 'icosahedron', args: [3.5, 1], color: '#0ea5e9', pace: 0.12, phase: 1.1 },
  { home: [ -7, -9, -1], type: 'octahedron',  args: [3.8, 0], color: '#22d3ee', pace: 0.18, phase: 2.4 },
  { home: [ 12,  9, -5], type: 'torus',       args: [2.5, 0.5, 10, 48], color: '#00d4ff', pace: 0.10, phase: 3.8 },
]

function ExplorationWorld({ scroll, mouse }) {
  return (
    <group position={[0, 0, W.EXPLORATION.z]}>
      {EXPLORATION_DEFS.map((d, i) => (
        <ExplorationObject key={i} {...d} scroll={scroll} mouse={mouse} />
      ))}
      <ExplorationCloud />
    </group>
  )
}

function ExplorationObject({ home, type, args, color, pace, phase, scroll, mouse }) {
  const ref      = useRef()
  const geo      = useMemo(() => makeGeo(type, args), [type, ...args])
  const curPos   = useRef(new THREE.Vector3(...home))
  const curScale = useRef(0.001)
  const rotY     = useRef(Math.random() * Math.PI * 2)

  useFrame((state, delta) => {
    if (!ref.current) return
    const t  = state.clock.elapsedTime
    const p  = scroll.current.lerped
    const cZ = toCameraZ(p)

    const presence = worldPresence(cZ, W.EXPLORATION.z, 11)

    // ── TARGET: slow vast sinusoidal with large amplitudes ────────────────────
    // Objects drift majestically — like asteroids in deep space
    const tx = home[0] + Math.sin(t * pace * 0.55 + phase)  * 3.8 + mouse.current.x * 0.45
    const ty = home[1] + Math.cos(t * pace * 0.40 + phase * 0.8) * 2.4 + mouse.current.y * 0.38
    const tz = home[2] + Math.sin(t * pace * 0.28 + phase * 0.5) * 1.8

    // ── ULTRA damping — these objects feel like they're in micro-gravity ───────
    curPos.current.x = THREE.MathUtils.lerp(curPos.current.x, tx, K.ULTRA(delta))
    curPos.current.y = THREE.MathUtils.lerp(curPos.current.y, ty, K.ULTRA(delta))
    curPos.current.z = THREE.MathUtils.lerp(curPos.current.z, tz, K.ULTRA(delta))

    ref.current.position.copy(curPos.current)

    // ── ROTATION: very slow, stately drift ───────────────────────────────────
    const driftRate = pace * 0.008 * (delta * 60 / 60)
    rotY.current += driftRate
    ref.current.rotation.y = rotY.current
    ref.current.rotation.x = Math.sin(t * pace * 0.22) * 0.18

    // ── SCALE ─────────────────────────────────────────────────────────────────
    curScale.current = THREE.MathUtils.lerp(curScale.current, Math.max(0.001, presence), K.SMOOTH(delta))
    ref.current.scale.setScalar(Math.max(0.001, curScale.current))
  })

  return (
    <mesh ref={ref} geometry={geo}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.48}
        wireframe transparent opacity={0.60} />
    </mesh>
  )
}

function ExplorationCloud() {
  const ref  = useRef()
  const rotY = useRef(0)

  const { positions, colors } = useMemo(() => {
    const N   = 900
    const pos = new Float32Array(N * 3)
    const col = new Float32Array(N * 3)
    const palette = [
      new THREE.Color('#00d4ff'),
      new THREE.Color('#0ea5e9'),
      new THREE.Color('#22d3ee'),
    ]
    for (let i = 0; i < N; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 58
      pos[i * 3 + 1] = (Math.random() - 0.5) * 36
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18
      const c = palette[Math.floor(Math.random() * 3)]
      const b = 0.15 + Math.random() * 0.85
      col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b
    }
    return { positions: pos, colors: col }
  }, [])

  useFrame((_, delta) => {
    rotY.current += 0.0007 * (delta * 60 / 60)
    if (ref.current) ref.current.rotation.y = rotY.current
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.14} vertexColors transparent opacity={0.52}
        sizeAttenuation depthWrite={false} />
    </points>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// WORLD 3: SIMULATION — 6×4 grid, synchronized wave, structured + precise
// ─────────────────────────────────────────────────────────────────────────────

const COLS = 6
const ROWS = 4
const STEP = 2.25

function SimulationWorld({ scroll }) {
  const cells = useMemo(() => {
    const list = []
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const distFromCenter = Math.sqrt(
          (c - (COLS - 1) / 2) ** 2 +
          (r - (ROWS - 1) / 2) ** 2
        )
        list.push({
          col: c, row: r,
          bx: (c - (COLS - 1) / 2) * STEP,
          by: (r - (ROWS - 1) / 2) * STEP,
          phase: c * 0.95 + r * 0.72,       // used for wave
          delay: distFromCenter * 0.055,     // cascade from center
        })
      }
    }
    return list
  }, [])

  return (
    <group position={[0, 0, W.SIMULATION.z]}>
      {cells.map((cell, i) => (
        <SimulationCell key={i} {...cell} scroll={scroll} />
      ))}
      <GridLines />
    </group>
  )
}

function SimulationCell({ col, row, bx, by, phase, delay, scroll }) {
  const ref      = useRef()
  const curY     = useRef(by)
  const curScale = useRef(0.001)
  const rotX     = useRef(0)
  const rotY     = useRef(0)

  useFrame((state, delta) => {
    if (!ref.current) return
    const t  = state.clock.elapsedTime
    const p  = scroll.current.lerped
    const cZ = toCameraZ(p)

    const presence = worldPresence(cZ, W.SIMULATION.z, 9)

    // ── WAVE DISPLACEMENT — synchronized, mathematical ────────────────────────
    // Two-dimensional sin wave across the grid (not random — this is simulation)
    const wave = Math.sin(col * 0.92 + t * 0.82) * Math.sin(row * 0.75 + t * 0.63) * 0.72
    const waveZ = Math.cos(col * 0.70 + t * 0.55) * 0.28

    // ── DAMPED LERP — snappy (grid should feel responsive and precise) ─────────
    curY.current = THREE.MathUtils.lerp(curY.current, by + wave, K.SNAPPY(delta))
    ref.current.position.set(bx, curY.current, waveZ)

    // ── ROTATION — synchronized slow spin across entire grid ─────────────────
    // All cells spin at same rate (no random variation — simulation is controlled)
    rotX.current += 0.0065 * (delta * 60 / 60)
    rotY.current += 0.0105 * (delta * 60 / 60)
    ref.current.rotation.set(rotX.current, rotY.current, 0)

    // ── SCALE — cascades inward from grid edges (delayed by dist-from-center) ──
    const delayedPresence = Math.max(0, presence - delay)
    curScale.current = THREE.MathUtils.lerp(curScale.current, Math.max(0.001, delayedPresence * 0.52), K.MEDIUM(delta))
    // Subtle breathe — very low amp (simulation cells barely breathe)
    const breathe = 1 + Math.sin(t * 0.85 + phase * 0.15) * 0.016
    ref.current.scale.setScalar(Math.max(0.001, curScale.current * breathe))
  })

  return (
    <mesh ref={ref} position={[bx, by, 0]}>
      <icosahedronGeometry args={[0.65, 0]} />
      <meshStandardMaterial
        color="#00d4ff" emissive="#00d4ff" emissiveIntensity={0.92}
        roughness={0.08} metalness={0.92}
      />
    </mesh>
  )
}

function GridLines() {
  // Subtle structural grid lines — reinforce the "simulation" visual language
  const lineGeos = useMemo(() => {
    const result = []
    const halfW  = (COLS * STEP) / 2 + 1
    const halfH  = (ROWS * STEP) / 2 + 1

    for (let r = 0; r <= ROWS; r++) {
      const y = (r - ROWS / 2) * STEP
      result.push(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-halfW, y, -0.15),
        new THREE.Vector3( halfW, y, -0.15),
      ]))
    }
    for (let c = 0; c <= COLS; c++) {
      const x = (c - COLS / 2) * STEP
      result.push(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, -halfH, -0.15),
        new THREE.Vector3(x,  halfH, -0.15),
      ]))
    }
    return result
  }, [])

  return (
    <group>
      {lineGeos.map((geo, i) => (
        <line key={i} geometry={geo}>
          <lineBasicMaterial color="#00d4ff" transparent opacity={0.07} />
        </line>
      ))}
    </group>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT EXPERIENCE
// ─────────────────────────────────────────────────────────────────────────────

export default function ProjectsExperience({ scroll }) {
  const mouse = useMouse()

  return (
    <>
      {/* Scene background — lerped per world in EnvironmentController */}
      <color attach="background" args={['#080112']} />

      {/* Atmospheric fog creates depth and world separation */}
      <fog attach="fog" args={['#080112', 8, 52]} />

      {/* Camera and environment */}
      <CameraController      scroll={scroll} mouse={mouse} />
      <EnvironmentController scroll={scroll} />

      {/* The three worlds — each anchored at its Z position */}
      <RoleplayWorld    scroll={scroll} mouse={mouse} />
      <ExplorationWorld scroll={scroll} mouse={mouse} />
      <SimulationWorld  scroll={scroll} />

      {/* Postprocessing */}
      <EffectComposer>
        <Bloom
          luminanceThreshold={0.10}
          luminanceSmoothing={0.90}
          intensity={2.2}
          blendFunction={BlendFunction.ADD}
        />
        <Vignette eskil={false} offset={0.20} darkness={0.90} />
      </EffectComposer>
    </>
  )
}
