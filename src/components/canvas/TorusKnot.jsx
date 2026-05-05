import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function TorusKnot({ mouseRef }) {
  const meshRef  = useRef()
  const glowRef  = useRef()
  const ringRef1 = useRef()
  const ringRef2 = useRef()

  const geo = useMemo(() => new THREE.TorusKnotGeometry(2, 0.55, 180, 24, 2, 3), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (meshRef.current) {
      meshRef.current.rotation.x = t * 0.12
      meshRef.current.rotation.y = t * 0.18
      meshRef.current.rotation.z = t * 0.07

      if (mouseRef?.current) {
        meshRef.current.position.x += (mouseRef.current.x * 0.6 - meshRef.current.position.x) * 0.03
        meshRef.current.position.y += (mouseRef.current.y * 0.4 - meshRef.current.position.y) * 0.03
      }
    }
    if (glowRef.current) {
      glowRef.current.rotation.x = -t * 0.12
      glowRef.current.rotation.y = -t * 0.18
      const s = 1 + Math.sin(t * 0.8) * 0.04
      glowRef.current.scale.setScalar(s)
    }
    if (ringRef1.current) ringRef1.current.rotation.z = t * 0.3
    if (ringRef2.current) ringRef2.current.rotation.x = t * 0.25
  })

  return (
    <group>
      {/* Main wireframe knot */}
      <mesh ref={meshRef} geometry={geo}>
        <meshStandardMaterial
          color="#7c3aed"
          emissive="#7c3aed"
          emissiveIntensity={0.9}
          wireframe
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Solid fill layer underneath */}
      <mesh geometry={geo} scale={0.985}>
        <meshStandardMaterial
          color="#050510"
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Glow outer shell */}
      <mesh ref={glowRef} geometry={geo} scale={1.06}>
        <meshStandardMaterial
          color="#00d4ff"
          emissive="#00d4ff"
          emissiveIntensity={0.3}
          wireframe
          transparent
          opacity={0.2}
        />
      </mesh>

      {/* Orbit ring 1 */}
      <mesh ref={ringRef1} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.6, 0.018, 8, 120]} />
        <meshBasicMaterial color="#7c3aed" transparent opacity={0.4} />
      </mesh>

      {/* Orbit ring 2 */}
      <mesh ref={ringRef2} rotation={[0.5, 0, 0]}>
        <torusGeometry args={[4.2, 0.012, 8, 120]} />
        <meshBasicMaterial color="#00d4ff" transparent opacity={0.25} />
      </mesh>
    </group>
  )
}
