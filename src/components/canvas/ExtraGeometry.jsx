import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* Floating crystal — elongated octahedron variant */
function Crystal({ position, color, scale = 1, rotSpeed = 1, floatOffset = 0 }) {
  const ref = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ref.current) {
      ref.current.rotation.x = t * rotSpeed * 0.4
      ref.current.rotation.y = t * rotSpeed * 0.7
      ref.current.position.y = position[1] + Math.sin(t * 0.5 + floatOffset) * 0.5
    }
  })

  return (
    <mesh ref={ref} position={position} scale={scale}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.7}
        roughness={0.05}
        metalness={0.95}
        transparent
        opacity={0.8}
      />
    </mesh>
  )
}

/* Neon ring floating in space */
function NeonRing({ position, color, rx = 0, ry = 0, scale = 1, speed = 1 }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = rx + state.clock.elapsedTime * speed * 0.15
      ref.current.rotation.y = ry + state.clock.elapsedTime * speed * 0.22
    }
  })
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <torusGeometry args={[1, 0.04, 12, 80]} />
      <meshBasicMaterial color={color} transparent opacity={0.7} />
    </mesh>
  )
}

/* Glowing mini icosahedra cluster */
function MiniCluster({ center, count = 6, color }) {
  const meshes = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2
      const r = 1.2 + Math.random() * 0.5
      return {
        pos: [center[0] + r * Math.cos(angle), center[1] + (Math.random() - 0.5) * 1.5, center[2] + r * Math.sin(angle)],
        scale: 0.12 + Math.random() * 0.15,
        offset: Math.random() * Math.PI * 2,
      }
    })
  }, [count, center])

  const groupRef = useRef()
  useFrame((state) => {
    if (groupRef.current) groupRef.current.rotation.y = state.clock.elapsedTime * 0.15
  })

  return (
    <group ref={groupRef}>
      {meshes.map((m, i) => (
        <mesh key={i} position={m.pos} scale={m.scale}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
        </mesh>
      ))}
    </group>
  )
}

const CRYSTALS = [
  { position: [-7,  1, -6],  color: '#7c3aed', scale: 0.55, rotSpeed: 0.7, floatOffset: 0 },
  { position: [7,  -2, -8],  color: '#00d4ff', scale: 0.45, rotSpeed: 0.9, floatOffset: 1 },
  { position: [-4,  4, -12], color: '#ff2d78', scale: 0.65, rotSpeed: 0.5, floatOffset: 2 },
  { position: [5,   3, -5],  color: '#a855f7', scale: 0.4,  rotSpeed: 1.1, floatOffset: 3 },
  { position: [-9, -3, -9],  color: '#00d4ff', scale: 0.5,  rotSpeed: 0.6, floatOffset: 4 },
  { position: [9,   1, -11], color: '#7c3aed', scale: 0.35, rotSpeed: 1.3, floatOffset: 5 },
]

const RINGS = [
  { position: [-5,  2, -8],  color: '#7c3aed', rx: 1.2, ry: 0.4, scale: 1.8, speed: 0.8 },
  { position: [6,  -1, -10], color: '#00d4ff', rx: 0.3, ry: 0.9, scale: 2.2, speed: 0.6 },
  { position: [0,   5, -15], color: '#ff2d78', rx: 0.7, ry: 0.2, scale: 2.8, speed: 0.5 },
  { position: [-8,  0, -12], color: '#a855f7', rx: 1.5, ry: 1.1, scale: 1.5, speed: 1.0 },
]

export default function ExtraGeometry() {
  return (
    <group>
      {CRYSTALS.map((c, i) => <Crystal key={`c${i}`} {...c} />)}
      {RINGS.map((r, i)    => <NeonRing key={`r${i}`} {...r} />)}
      <MiniCluster center={[3, -4, -7]}  color="#7c3aed" count={8} />
      <MiniCluster center={[-6, 5, -10]} color="#00d4ff" count={6} />
      <MiniCluster center={[8, 2, -14]}  color="#ff2d78" count={7} />
    </group>
  )
}
