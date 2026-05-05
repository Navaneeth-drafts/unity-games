/**
 * RingTunnel.jsx — 22 neon rings along the Z axis.
 *
 * PERFORMANCE FIX: was 22 separate Ring components each with their own useFrame.
 * That means 22 separate JS→GPU state updates per frame.
 *
 * Now: single useFrame in the parent iterates all ring refs in one loop —
 * one callback registration, one scheduler slot per frame.
 * Torus segments reduced: 90 → 56 (background geometry, not hero object).
 */
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const RING_COUNT = 22
const OPA_LERP   = 0.055   // fixed lerp factor (assumes ~60fps target)

function buildRings() {
  return Array.from({ length: RING_COUNT }, (_, i) => {
    const t = i / (RING_COUNT - 1)
    const z = 8 - t * 42   // z: +8 → -34

    const color = new THREE.Color()
    if (t < 0.5) color.lerpColors(new THREE.Color('#7c3aed'), new THREE.Color('#00d4ff'), t * 2)
    else         color.lerpColors(new THREE.Color('#00d4ff'), new THREE.Color('#ff2d78'), (t - 0.5) * 2)

    const radius     = 1.6 + Math.sin(t * Math.PI) * 1.6 + Math.sin(i * 1.3) * 0.4
    const tubeRadius = 0.022 + Math.random() * 0.022
    const tiltX      = (Math.random() - 0.5) * 0.45
    const tiltY      = (Math.random() - 0.5) * 0.45
    const rotSpeed   = (Math.random() - 0.5) * 0.012
    const floatPhase = i * 0.62

    return { z, radius, color: color.getHex(), tubeRadius, tiltX, tiltY, rotSpeed, floatPhase }
  })
}

export default function RingTunnel({ rig }) {
  const rings    = useMemo(buildRings, [])
  const groupRef = useRef()
  // One ref array for all ring meshes
  const meshRefs   = useRef(rings.map(() => ({ current: null })))
  const opacities  = useRef(rings.map(() => 0))
  const rotZs      = useRef(rings.map(() => 0))

  // ── SINGLE useFrame for all rings ────────────────────────────────────────────
  useFrame((state) => {
    if (!groupRef.current) return
    const t      = state.clock.elapsedTime
    const tunnel = rig.curve(0.20, 0.55)
    const deep   = rig.curve(0.58, 0.82)
    // Shared target opacity — same for all rings (they all appear / disappear together)
    const targetOpacity = Math.max(0, tunnel * 0.88 - deep * 0.88)

    for (let i = 0; i < rings.length; i++) {
      const mesh = meshRefs.current[i].current
      if (!mesh) continue
      const ring = rings[i]

      // Opacity lerp
      opacities.current[i] += (targetOpacity - opacities.current[i]) * OPA_LERP
      mesh.material.opacity = opacities.current[i]

      // Rotation drift
      rotZs.current[i] += ring.rotSpeed
      mesh.rotation.z    = ring.tiltX * 0.5 + rotZs.current[i]   // tiltX used as base offset

      // Organic float
      mesh.position.z = ring.z + Math.cos(t * 0.28 + ring.floatPhase) * 0.35

      // Breathe scale
      const breathe = 1 + Math.sin(t * 0.45 + ring.floatPhase) * 0.028
      mesh.scale.setScalar(breathe)
    }
  })

  return (
    <group ref={groupRef}>
      {rings.map((ring, i) => (
        <mesh
          key={i}
          ref={meshRefs.current[i]}
          position={[0, 0, ring.z]}
          rotation={[ring.tiltX, ring.tiltY, 0]}
        >
          {/* Segments reduced 90 → 56: background rings, no close-up inspection */}
          <torusGeometry args={[ring.radius, ring.tubeRadius, 6, 56]} />
          <meshBasicMaterial
            color={ring.color}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}
