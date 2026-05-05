/**
 * SceneObjects.jsx — Multi-layer scroll + time animation system
 *
 * ═══════════════════════════════════════════════════════════════
 * MOTION LAYERS (applied to every object in order):
 *
 *  ① SCROLL TARGET   — section weights map to target position/scale
 *  ② EXPONENTIAL LERP — frame-rate-independent damping gives cinematic weight
 *  ③ ORGANIC FLOAT   — multi-frequency sinusoidals ensure constant micro-motion
 *  ④ DEPTH PARALLAX  — objects near camera react more than distant ones
 *  ⑤ ROTATION DRIFT  — additive drift (+= never =) + scroll-speed-boosted
 *  ⑥ BREATHE PULSE   — subtle sin-based scale oscillation (never fully static)
 *
 * FRAME-RATE INDEPENDENT LERP:
 *   use `1 - Math.pow(keep, delta * 60)` where keep ≈ 1 - lerpRate
 *   At 60fps:  1 - (0.95)^1.0  = 0.050
 *   At 120fps: 1 - (0.95)^0.5  = 0.025 (half per frame, twice as many frames → same feel)
 *   At 30fps:  1 - (0.95)^2.0  = 0.095 (double per frame, half as many → same feel)
 * ═══════════════════════════════════════════════════════════════
 */
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useMouse } from '../../hooks/useMouse'

// ─── Shared lerp speed presets ───────────────────────────────────────────────
// All frame-rate independent. Use in useFrame with delta.
const KEEP = {
  ULTRA:  (dt) => 1 - Math.pow(0.970, dt * 60), // ~3%/frame — very heavy, space travel
  HEAVY:  (dt) => 1 - Math.pow(0.950, dt * 60), // ~5%/frame — weighted, cinematic
  SMOOTH: (dt) => 1 - Math.pow(0.920, dt * 60), // ~8%/frame — smooth
  MEDIUM: (dt) => 1 - Math.pow(0.880, dt * 60), // ~12%/frame — responsive
  SNAPPY: (dt) => 1 - Math.pow(0.800, dt * 60), // ~20%/frame — fast react
}

// ─── Genesis Cluster ─────────────────────────────────────────────────────────
//
// 8 wireframe shapes arranged at various depths.
// Parallax strength encodes depth layer:
//   1.0 = foreground (z ≈ -8)   reacts MOST to scroll
//   0.7 = midground  (z ≈ -14)
//   0.4 = background (z ≈ -22)  reacts LEAST to scroll

const GENESIS_OBJECTS = [
  // foreground layer (z: -8 to -10) — strong scroll response
  { home: [-10,  4, -10], geo: 'icosahedron', args: [2, 1],         color: '#7c3aed', floatPhase: 0.0, parallax: 1.00 },
  { home: [ 12,  6,  -8], geo: 'octahedron',  args: [1.8, 0],       color: '#a855f7', floatPhase: 1.4, parallax: 1.00 },
  { home: [-13, -1,  -7], geo: 'octahedron',  args: [2.0, 0],       color: '#00d4ff', floatPhase: 2.7, parallax: 1.00 },
  // midground layer (z: -13 to -18)
  { home: [  9, -3, -14], geo: 'octahedron',  args: [2.2, 0],       color: '#00d4ff', floatPhase: 0.8, parallax: 0.68 },
  { home: [ -5, -6, -18], geo: 'torus',       args: [1.5, 0.4, 10, 40], color: '#ff2d78', floatPhase: 1.9, parallax: 0.65 },
  { home: [ -2, -8, -15], geo: 'torus',       args: [1.3, 0.3, 10, 36], color: '#a855f7', floatPhase: 3.5, parallax: 0.68 },
  // background layer (z: -20 to -26)
  { home: [  4,  9, -22], geo: 'icosahedron', args: [3.0, 1],       color: '#7c3aed', floatPhase: 2.2, parallax: 0.42 },
  { home: [  8,  0, -25], geo: 'octahedron',  args: [2.5, 0],       color: '#00d4ff', floatPhase: 4.1, parallax: 0.38 },
]

function createGeo(geo, args) {
  if (geo === 'icosahedron') return new THREE.IcosahedronGeometry(...args)
  if (geo === 'octahedron')  return new THREE.OctahedronGeometry(...args)
  if (geo === 'torus')       return new THREE.TorusGeometry(...args)
  return new THREE.IcosahedronGeometry(1, 0)
}

function GenesisShape({ home, color, geo, args, floatPhase, parallax, rig }) {
  const meshRef  = useRef()
  const mouse    = useMouse()
  const geometry = useMemo(() => createGeo(geo, args), [geo, args])

  // ── Damped state refs (never reset between frames) ───────────────────────
  const curPos   = useRef(new THREE.Vector3(home[0], home[1], home[2]))
  const curScale = useRef(0.001)  // starts invisible → assembles in phase 0
  const rotX     = useRef(0)
  const rotY     = useRef(Math.random() * Math.PI * 2)
  const rotZ     = useRef(0)
  
  // Initial spawn explosion effect
  const entryPhase = useRef(0)

  useFrame((state, delta) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime

    // Intro spawn fast exponential approach (0 -> 1)
    entryPhase.current = THREE.MathUtils.lerp(entryPhase.current, 1, 1 - Math.pow(0.92, delta * 60))

    // ── ① SECTION WEIGHTS ────────────────────────────────────────────────────
    const intro  = rig.curve(0.00, 0.25)  // hero    — objects assemble
    const tunnel = rig.curve(0.24, 0.52)  // projects — objects spread + retreat
    const deep   = rig.curve(0.50, 0.76)  // services — objects very far
    const outro  = rig.curve(0.75, 1.00)  // contact  — objects dissolve

    // ── WOW MOMENT: EXPLOSION SCATTER ON SCROLL SPEED ────────────────────────
    // If user scrolls fast, velocity peaks and objects violently push outward
    const velocity = rig.getVelocity ? rig.getVelocity() : 0
    const explosionRadius = 0 // Dramatic push removed to prevent shaking

    // ── ② SCROLL TARGET POSITION ─────────────────────────────────────────────
    // Stage 1 (tunnel): Objects spread RADIALLY outward
    // Stage 2 (deep):   Objects push even further
    const radial = tunnel * 1.55 + deep * 2.80 + (explosionRadius * 0.1)
    const retreat = (tunnel * 7.0 + deep * 18.0) * parallax + explosionRadius

    const tx = home[0] * (1 + radial)
    const ty = home[1] * (1 + radial * 0.65)
    const tz = home[2] - retreat

    // ── ③ DAMPED LERP — exponential, frame-rate independent ──────────────────
    // Using SNAPPY for explosion so it retracts quickly but smoothly
    curPos.current.x = THREE.MathUtils.lerp(curPos.current.x, tx, explosionRadius > 1 ? KEEP.SNAPPY(delta) : KEEP.ULTRA(delta))
    curPos.current.y = THREE.MathUtils.lerp(curPos.current.y, ty, explosionRadius > 1 ? KEEP.SNAPPY(delta) : KEEP.ULTRA(delta))
    curPos.current.z = THREE.MathUtils.lerp(curPos.current.z, tz, explosionRadius > 1 ? KEEP.SNAPPY(delta) : KEEP.ULTRA(delta))

    // ── ④ ORGANIC FLOAT & MOUSE TILT ─────────────────────────────────────────
    const freq = 0.28 + floatPhase * 0.04
    const fY = Math.sin(t * freq          + floatPhase)        * 0.68
    const fX = Math.sin(t * freq * 0.73   + floatPhase * 1.4)  * 0.30
    const fZ = Math.cos(t * freq * 0.57   + floatPhase * 0.9)  * 0.38

    // Mouse parallax repulsion (objects slightly evade cursor)
    const mx = mouse.current.x * 2.0 * parallax
    const my = mouse.current.y * 2.0 * parallax

    meshRef.current.position.set(
      curPos.current.x + fX + mx,
      curPos.current.y + fY + my,
      curPos.current.z + fZ
    )

    // ── ⑤ ROTATION DRIFT ─────────────────────────────────────────────────────
    const driftT  = delta * 60 / 60
    // Spin violently on load (1 - entryPhase), then settle to normal rotation
    const spawnSpin = (1 - entryPhase.current) * 20
    const rotMult = 1 + tunnel * 5.5 + deep * 2.0 + explosionRadius * 0.5 + spawnSpin
    const baseRate = 0.0040 * rotMult * driftT

    rotX.current += baseRate * 0.58
    rotY.current += baseRate * 1.00
    rotZ.current += baseRate * 0.34
    
    // Mouse tilt interaction
    const tiltX = mouse.current.y * 0.3 * parallax
    const tiltY = mouse.current.x * 0.3 * parallax

    meshRef.current.rotation.set(
      rotX.current + tiltX, 
      rotY.current + tiltY, 
      rotZ.current
    )

    // ── ⑥ SCALE — Intro fast spawn + breathe pulse ───────────────────────────
    // Target scale uses intro (scroll) BUT multiplied by entryPhase (load animation)
    // So on page load, it shoots from 0 to 1 with elastic feel
    const targetScale = intro * (1 - Math.min(1, outro * 1.35)) * entryPhase.current
    curScale.current  = THREE.MathUtils.lerp(curScale.current, Math.max(0.001, targetScale), KEEP.SMOOTH(delta))

    const breathe = 1 + Math.sin(t * 0.50 + floatPhase * 0.7) * 0.030
    // Burst scale on scroll velocity
    const velocityScale = 1 + explosionRadius * 0.02
    
    meshRef.current.scale.setScalar(Math.max(0.001, curScale.current * breathe * velocityScale))
  })

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshPhongMaterial
        color={color} emissive={color}
        emissiveIntensity={0.75} wireframe
        transparent opacity={0.78}
      />
    </mesh>
  )
}

function GenesisCluster({ rig }) {
  return (
    <group>
      {GENESIS_OBJECTS.map((obj, i) => (
        <GenesisShape key={i} {...obj} rig={rig} />
      ))}
    </group>
  )
}

// ─── Deep World — Torus Knot Landmark ────────────────────────────────────────

function DeepLandmark({ rig }) {
  const groupRef = useRef()
  const knotRef  = useRef()
  const shellRef = useRef()
  const ring1Ref = useRef()
  const ring2Ref = useRef()

  // Damped state
  const curScale = useRef(0.001)
  const curZ     = useRef(-24)         // starts far, approaches during phase 2
  const curY     = useRef(0)
  const knotRotX = useRef(0)
  const knotRotY = useRef(0)

  const knotGeo = useMemo(() => new THREE.TorusKnotGeometry(2.2, 0.6, 120, 16, 2, 3), [])
  const shellGeo = useMemo(() => new THREE.TorusKnotGeometry(2.2, 0.63, 120, 16, 2, 3), [])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime

    const deep  = rig.curve(0.50, 0.76)
    const outro = rig.curve(0.75, 1.00)

    // ── ① SCROLL TARGET: position & scale ────────────────────────────────────
    // Deep phase: landmark emerges from z=-24 → z=-19 (approaches, feels close)
    // Outro: drifts back z=-19 → z=-26 (recedes as camera rises)
    const targetZ     = -24 + deep * 5.5 - outro * 7.0
    const targetY     =  0  + Math.sin(deep * Math.PI) * 1.2  // slight arc
    const targetScale = deep * (1 - outro * 0.9)

    // ── ② DAMPED LERP (heavy — landmark has mass) ─────────────────────────────
    curZ.current     = THREE.MathUtils.lerp(curZ.current,     targetZ,     KEEP.ULTRA(delta))
    curY.current     = THREE.MathUtils.lerp(curY.current,     targetY,     KEEP.HEAVY(delta))
    curScale.current = THREE.MathUtils.lerp(curScale.current, Math.max(0.001, targetScale), KEEP.SMOOTH(delta))

    // ── ③ ORGANIC FLOAT on top of damped position ────────────────────────────
    const floatY = Math.sin(t * 0.22) * 0.55
    const floatX = Math.sin(t * 0.17 + 1.2) * 0.35

    groupRef.current.position.set(floatX, curY.current + floatY, curZ.current)
    groupRef.current.scale.setScalar(curScale.current)

    // ── ⑤ ROTATION DRIFT — additive, never absolute ──────────────────────────
    const rotRate = delta * 60 / 60
    knotRotX.current += 0.0012 * rotRate
    knotRotY.current += 0.0018 * rotRate

    if (knotRef.current) {
      knotRef.current.rotation.x = knotRotX.current
      knotRef.current.rotation.y = knotRotY.current
    }
    if (shellRef.current) {
      shellRef.current.rotation.x = -knotRotX.current * 0.9
      shellRef.current.rotation.y = -knotRotY.current * 0.9
    }

    // Orbit rings rotate continuously (different axes = complex feeling)
    if (ring1Ref.current) ring1Ref.current.rotation.z += 0.0030 * rotRate
    if (ring2Ref.current) ring2Ref.current.rotation.x += 0.0024 * rotRate
  })

  const ORBITERS = useMemo(() => (
    Array.from({ length: 6 }, (_, i) => ({
      baseAngle : (i / 6) * Math.PI * 2,
      radius    : 5 + (i % 2) * 1.6,
      color     : ['#7c3aed','#00d4ff','#ff2d78','#a855f7','#00d4ff','#7c3aed'][i],
      yBase     : (i % 3 - 1) * 1.8,
      orbitSpeed: 0.28 + i * 0.04,
      floatPhase: i * 1.05,
    }))
  ), [])

  return (
    <group ref={groupRef} position={[0, 0, -24]}>
      {/* Solid core */}
      <mesh geometry={knotGeo} scale={0.97}>
        <meshPhongMaterial color="#020208" />
      </mesh>

      {/* Wireframe knot */}
      <mesh ref={knotRef} geometry={knotGeo}>
        <meshPhongMaterial color="#7c3aed" emissive="#7c3aed" emissiveIntensity={0.9}
          wireframe transparent opacity={0.9} />
      </mesh>

      {/* Glow shell */}
      <mesh ref={shellRef} geometry={shellGeo} scale={1.09}>
        <meshPhongMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={0.22}
          wireframe transparent opacity={0.16} />
      </mesh>

      {/* Orbit rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.2, 0.016, 8, 120]} />
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.5} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[0.6, 0, 0]}>
        <torusGeometry args={[5.2, 0.011, 8, 120]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.28} />
      </mesh>

      {/* Orbiting crystals */}
      {ORBITERS.map((orb, i) => (
        <OrbitalCrystal key={i} {...orb} rig={rig} />
      ))}
    </group>
  )
}

function OrbitalCrystal({ baseAngle, radius, color, yBase, orbitSpeed, floatPhase, rig }) {
  const ref      = useRef()
  // Damped current position for smooth orbital entry
  const curPos   = useRef(new THREE.Vector3(
    Math.cos(baseAngle) * radius,
    yBase,
    Math.sin(baseAngle) * radius
  ))
  const curScale = useRef(0.001)

  useFrame((state, delta) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime

    const deep  = rig.curve(0.50, 0.76)
    const outro = rig.curve(0.75, 1.00)

    // ── ① SCROLL TARGET: orbit radius expands with deep progress ─────────────
    const targetRadius = radius * (0.2 + deep * 0.9)  // orbit radius grows in
    const orbitAngle   = baseAngle + t * orbitSpeed

    // Target position = point on orbit circle at current angle
    const tx = Math.cos(orbitAngle) * targetRadius
    const tz = Math.sin(orbitAngle) * targetRadius

    // Target Y = base + float
    const ty = yBase + Math.sin(t * 0.52 + floatPhase) * 1.2

    // ── ② DAMPED LERP — crystals lag slightly behind orbit (feels liquid) ────
    curPos.current.x = THREE.MathUtils.lerp(curPos.current.x, tx, KEEP.SNAPPY(delta))
    curPos.current.y = THREE.MathUtils.lerp(curPos.current.y, ty, KEEP.MEDIUM(delta))
    curPos.current.z = THREE.MathUtils.lerp(curPos.current.z, tz, KEEP.SNAPPY(delta))

    ref.current.position.copy(curPos.current)

    // ── ③ ORGANIC FLOAT micro-wobble on top ──────────────────────────────────
    ref.current.position.x += Math.sin(t * 0.88 + floatPhase) * 0.18
    ref.current.position.y += Math.cos(t * 0.65 + floatPhase) * 0.14

    // ── ⑤ ROTATION DRIFT — additive tumble ───────────────────────────────────
    ref.current.rotation.x += 0.008 * (delta * 60 / 60)
    ref.current.rotation.y += 0.012 * (delta * 60 / 60)
    ref.current.rotation.z += 0.005 * (delta * 60 / 60)

    // ── ⑥ SCALE — timed with deep phase ──────────────────────────────────────
    const targetScale = deep * (1 - outro * 0.9)
    curScale.current = THREE.MathUtils.lerp(curScale.current, Math.max(0.001, targetScale), KEEP.SMOOTH(delta))
    ref.current.scale.setScalar(Math.max(0.001, curScale.current * 0.5))
  })

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.45, 0]} />
      <meshPhongMaterial color={color} emissive={color} emissiveIntensity={0.85}
        shininess={90} specular="#ffffff" />
    </mesh>
  )
}

// ─── Outro — Vast Wireframe Icosahedron ──────────────────────────────────────

function OutroSphere({ rig }) {
  const ref      = useRef()
  const curZ     = useRef(-55)
  const curScale = useRef(0.001)
  const rotY     = useRef(0)
  const rotX     = useRef(0)

  useFrame((state, delta) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime

    const outro = rig.curve(0.75, 1.00)

    // ── ① SCROLL TARGET: sphere emerges from deep z, rises into view ─────────
    const targetZ     = -55 + outro * 15   // emerges from z=-55 → z=-40
    const targetScale = outro * 0.85

    // ── ② DAMPED LERP ─────────────────────────────────────────────────────────
    curZ.current     = THREE.MathUtils.lerp(curZ.current,     targetZ,     KEEP.ULTRA(delta))
    curScale.current = THREE.MathUtils.lerp(curScale.current, Math.max(0.001, targetScale), KEEP.HEAVY(delta))

    // ── ③ ORGANIC FLOAT: slow bob on top of damped position ──────────────────
    const floatY = Math.sin(t * 0.15) * 3.0

    ref.current.position.set(
      Math.sin(t * 0.08) * 2.5,  // slow horizontal drift
      floatY,
      curZ.current
    )

    // ── ⑤ ROTATION DRIFT: very slow, stately rotation ───────────────────────
    rotY.current += 0.0008 * (delta * 60 / 60)
    rotX.current += 0.0003 * (delta * 60 / 60)
    ref.current.rotation.set(rotX.current, rotY.current, 0)

    ref.current.scale.setScalar(Math.max(0.001, curScale.current))
    ref.current.material.opacity = outro * 0.38
  })

  return (
    <mesh ref={ref} position={[0, 0, -55]}>
      <icosahedronGeometry args={[20, 2]} />
      <meshBasicMaterial color="#7c3aed" wireframe transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

// ─── Star Shell — distant space reference frame ───────────────────────────────

function StarShell() {
  const ref    = useRef()
  const rotY   = useRef(0)
  const rotX   = useRef(0)

  const { positions, colors } = useMemo(() => {
    const N   = 1100
    const pos = new Float32Array(N * 3)
    const col = new Float32Array(N * 3)
    const palette = [
      new THREE.Color('#7c3aed'),
      new THREE.Color('#00d4ff'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#a855f7'),
      new THREE.Color('#ff2d78'),
    ]
    for (let i = 0; i < N; i++) {
      const r     = 55 + Math.random() * 65
      const theta = Math.acos(2 * Math.random() - 1)
      const phi   = Math.random() * Math.PI * 2
      pos[i * 3]     = r * Math.sin(theta) * Math.cos(phi)
      pos[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi)
      pos[i * 3 + 2] = r * Math.cos(theta)
      const c = palette[Math.floor(Math.random() * palette.length)]
      const b = 0.25 + Math.random() * 0.75
      col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b
    }
    return { positions: pos, colors: col }
  }, [])

  useFrame((state, delta) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime

    // ── ⑤ ROTATION DRIFT — very slow shell rotation (depth cue) ──────────────
    rotY.current += 0.0004 * (delta * 60 / 60)
    rotX.current  = Math.sin(t * 0.060) * 0.04  // slow sinusoidal tilt
    ref.current.rotation.set(rotX.current, rotY.current, 0)
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.22} vertexColors transparent opacity={0.72}
        sizeAttenuation depthWrite={false} />
    </points>
  )
}

// ─── Ring Tunnel Particles ────────────────────────────────────────────────────

function TunnelParticles({ rig }) {
  const ref  = useRef()
  const rotZ = useRef(0)
  const rotY = useRef(0)
  const curOpacity = useRef(0)

  const { positions, colors } = useMemo(() => {
    const N   = 2200
    const pos = new Float32Array(N * 3)
    const col = new Float32Array(N * 3)
    const palette = [new THREE.Color('#7c3aed'), new THREE.Color('#00d4ff'), new THREE.Color('#a855f7')]
    for (let i = 0; i < N; i++) {
      const angle  = Math.random() * Math.PI * 2
      const radius = 3.5 + Math.random() * 11
      const z      = 8 - Math.random() * 50
      pos[i * 3]     = Math.cos(angle) * radius
      pos[i * 3 + 1] = Math.sin(angle) * radius
      pos[i * 3 + 2] = z
      const c = palette[Math.floor(Math.random() * palette.length)]
      const b = 0.18 + Math.random() * 0.65
      col[i * 3] = c.r * b; col[i * 3 + 1] = c.g * b; col[i * 3 + 2] = c.b * b
    }
    return { positions: pos, colors: col }
  }, [])

  useFrame((state, delta) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime

    const tunnel = rig.curve(0.22, 0.55)
    const deep   = rig.curve(0.55, 0.80)

    // ── ⑤ ROTATION DRIFT — additive (never absolute) ─────────────────────────
    rotZ.current += 0.0015 * (delta * 60 / 60)
    rotY.current += 0.0006 * (delta * 60 / 60)
    ref.current.rotation.set(
      Math.sin(t * 0.12) * 0.06,  // slow organic tilt
      rotY.current,
      rotZ.current
    )

    // ── ② DAMPED LERP on opacity (fade in with tunnel, out with deep) ─────────
    const targetOpacity = Math.max(0, tunnel * 0.65 - deep * 0.55)
    curOpacity.current = THREE.MathUtils.lerp(curOpacity.current, targetOpacity, KEEP.SMOOTH(delta))
    ref.current.material.opacity = curOpacity.current
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.07} vertexColors transparent opacity={0}
        sizeAttenuation depthWrite={false} />
    </points>
  )
}

// ─── Data Streams (Shooting lines during Tunnel phase) ──────────────────────────

function DataStreams({ rig }) {
  const meshRef = useRef()
  const curOpacity = useRef(0)
  const lineCount = 40

  const lines = useMemo(() => {
    const arr = []
    for (let i = 0; i < lineCount; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 30,
        y: (Math.random() - 0.5) * 20,
        z: Math.random() * -100,
        speed: 15 + Math.random() * 30,
        length: 2 + Math.random() * 8,
        color: new THREE.Color(['#00d4ff', '#7c3aed', '#ff2d78'][Math.floor(Math.random() * 3)])
      })
    }
    return arr
  }, [])

  const tempObject = useMemo(() => new THREE.Object3D(), [])

  useFrame((state, delta) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime

    const tunnel = rig.curve(0.20, 0.55)
    const deep   = rig.curve(0.50, 0.80)

    const targetOpacity = Math.max(0, tunnel * 0.8 - deep * 0.8)
    curOpacity.current = THREE.MathUtils.lerp(curOpacity.current, targetOpacity, KEEP.SMOOTH(delta))
    
    meshRef.current.material.opacity = curOpacity.current

    for (let i = 0; i < lineCount; i++) {
      const data = lines[i]
      data.z += data.speed * delta
      if (data.z > 10) {
        data.z = -100
        data.x = (Math.random() - 0.5) * 30
        data.y = (Math.random() - 0.5) * 20
      }
      
      tempObject.position.set(data.x, data.y, data.z)
      tempObject.scale.set(1, 1, data.length)
      tempObject.updateMatrix()
      meshRef.current.setMatrixAt(i, tempObject.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, lineCount]}>
      <boxGeometry args={[0.05, 0.05, 1]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} color="#ffffff" />
    </instancedMesh>
  )
}

// ─── Synthwave Grid Floor (Appears in Outro phase) ─────────────────────────────

function GridFloor({ rig }) {
  const gridRef = useRef()
  const curOpacity = useRef(0)
  const curY = useRef(-20)

  useFrame((state, delta) => {
    if (!gridRef.current) return
    const t = state.clock.elapsedTime

    const outro = rig.curve(0.70, 1.00)

    const targetOpacity = outro * 0.6
    const targetY = -8 + outro * 4

    curOpacity.current = THREE.MathUtils.lerp(curOpacity.current, targetOpacity, KEEP.SMOOTH(delta))
    curY.current = THREE.MathUtils.lerp(curY.current, targetY, KEEP.HEAVY(delta))

    gridRef.current.position.y = curY.current
    gridRef.current.material.opacity = curOpacity.current
    gridRef.current.position.z = (t * 2) % 2 // scrolling effect
  })

  return (
    <mesh ref={gridRef} position={[0, -20, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[100, 100, 40, 40]} />
      <meshBasicMaterial color="#00d4ff" wireframe transparent opacity={0} />
    </mesh>
  )
}

// ─── Root Export ─────────────────────────────────────────────────────────────

export default function SceneObjects({ rig }) {
  return (
    <group>
      <StarShell />
      <GenesisCluster   rig={rig} />
      <TunnelParticles  rig={rig} />
      <DataStreams      rig={rig} />
      <DeepLandmark     rig={rig} />
      <OutroSphere      rig={rig} />
      <GridFloor        rig={rig} />
    </group>
  )
}
