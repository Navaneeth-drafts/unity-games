import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Reduced from 6000 → 2200.
// The field is a full-screen background layer at radius 35–60 units away —
// the user never notices individual particles, only the overall haze.
// 2200 points update 1 uniform (rotation) per frame — negligible GPU cost.
const COUNT = 2200

export default function ParticleField() {
  const pointsRef = useRef()

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3)
    const colors    = new Float32Array(COUNT * 3)

    const palette = [
      new THREE.Color('#7c3aed'),
      new THREE.Color('#00d4ff'),
      new THREE.Color('#ff2d78'),
      new THREE.Color('#a855f7'),
    ]

    for (let i = 0; i < COUNT; i++) {
      const r     = 35 + Math.random() * 25
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(2 * Math.random() - 1)

      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.5
      positions[i * 3 + 2] = r * Math.cos(phi)

      const c          = palette[Math.floor(Math.random() * palette.length)]
      const brightness = 0.4 + Math.random() * 0.6
      colors[i * 3]     = c.r * brightness
      colors[i * 3 + 1] = c.g * brightness
      colors[i * 3 + 2] = c.b * brightness
    }
    return { positions, colors }
  }, [])

  // Only mutating rotation — single matrix upload, compositor-cheap
  useFrame((state) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.012
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.008) * 0.06
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]}    />
      </bufferGeometry>
      <pointsMaterial
        size={0.10}
        vertexColors
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}
