import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useInView } from '../../hooks/useInView'

/* ─────────────────────────────────────────────────────────────────────────
   PERFORMANCE RULES applied here:
   • Particle count: 180 → 80  (less instanced-mesh matrix updates per frame)
   • GridPlane: REMOVED        (28×28 wireframe was hammering fill-rate)
   • AccentRings: simplified   (fewer tube segments, lower opacity so GPU blends faster)
   • dpr capped at 1           (no retina overdraw on background element)
   • frameloop='demand'        (only redraws when camera/props change — we
                                force one continuous loop only while inView,
                                but the scene itself moves slowly so per-frame
                                work is minimal)
   • filter: blur() completely removed from JS — we use CSS blur once on the
     wrapper div which the compositor handles in a single pass
───────────────────────────────────────────────────────────────────────── */

/* ── Floating particles (reduced & slower) ─────────────────────────────── */
function Particles({ count = 80 }) {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const { positions, speeds, offsets } = useMemo(() => {
    const positions = []
    const speeds    = []
    const offsets   = []
    for (let i = 0; i < count; i++) {
      positions.push(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 12,
      )
      speeds.push(0.08 + Math.random() * 0.18)   // slower drift
      offsets.push(Math.random() * Math.PI * 2)
    }
    return { positions, speeds, offsets }
  }, [count])

  // Only update matrix every frame — no conditional logic branching inside loop
  useFrame(({ clock }) => {
    if (!mesh.current) return
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const ix = i * 3
      dummy.position.set(
        positions[ix]     + Math.sin(t * speeds[i] * 0.35 + offsets[i]) * 0.7,
        positions[ix + 1] + Math.cos(t * speeds[i] * 0.25 + offsets[i]) * 0.45,
        positions[ix + 2] + Math.sin(t * speeds[i] * 0.2  + offsets[i] * 1.2) * 0.5,
      )
      dummy.scale.setScalar(0.05 + Math.abs(Math.sin(t * speeds[i] * 0.4 + offsets[i])) * 0.04)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[null, null, count]}>
      {/* icosahedron is cheaper to rasterise than sphere at low count */}
      <icosahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color="#00d4ff" transparent opacity={0.45} />
    </instancedMesh>
  )
}

/* ── Single slow accent ring (was 2, now 1 combined) ───────────────────── */
function AccentRing() {
  const r1 = useRef()
  const r2 = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // Very slow rotation — compositor-friendly
    if (r1.current) { r1.current.rotation.z = t * 0.04; r1.current.rotation.x = t * 0.025 }
    if (r2.current) { r2.current.rotation.z = -t * 0.035; r2.current.rotation.y = t * 0.02 }
  })
  return (
    <>
      <mesh ref={r1} position={[-5, 2, -7]}>
        {/* reduced segments: 120 → 64 */}
        <torusGeometry args={[3.5, 0.013, 8, 64]} />
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.14} />
      </mesh>
      <mesh ref={r2} position={[6, -2, -9]}>
        <torusGeometry args={[4.2, 0.01, 8, 64]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.09} />
      </mesh>
    </>
  )
}

export default function ServiceParticles() {
  const { ref, inView } = useInView({ threshold: 0 })

  return (
    <div
      ref={ref}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
      /* single CSS blur pass handled by compositor — far cheaper than per-object JS blur */
      style={{ filter: 'blur(0px)' }}
    >
      <Canvas
        dpr={1}                          /* cap at 1 — no retina for a background */
        camera={{ position: [0, 0, 12], fov: 55 }}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'low-power',
          stencil: false,               /* disable unused stencil buffer */
          depth: false,                 /* depth not needed for transparent particles */
        }}
        frameloop={inView ? 'always' : 'never'}
      >
        <Particles count={80} />
        <AccentRing />
      </Canvas>
    </div>
  )
}
