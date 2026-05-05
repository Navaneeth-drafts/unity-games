import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const SHAPES = [
  { geo: 'icosahedron', args: [1.2, 1], pos: [-5, 2, -4],   speed: 0.3, color: '#7c3aed' },
  { geo: 'octahedron',  args: [0.9, 0], pos: [6, -1, -6],   speed: 0.2, color: '#00d4ff' },
  { geo: 'torus',       args: [1, 0.35, 16, 32], pos: [2, 3.5, -8], speed: 0.25, color: '#ff2d78' },
  { geo: 'icosahedron', args: [0.7, 1], pos: [-7, -2.5, -5], speed: 0.4, color: '#a855f7' },
  { geo: 'octahedron',  args: [1.3, 0], pos: [4, 1, -12],   speed: 0.18, color: '#00d4ff' },
  { geo: 'torus',       args: [0.7, 0.25, 12, 24], pos: [-3, -4, -7], speed: 0.35, color: '#7c3aed' },
  { geo: 'icosahedron', args: [0.5, 1], pos: [8, 4, -10],   speed: 0.45, color: '#ff2d78' },
  { geo: 'octahedron',  args: [0.6, 0], pos: [-1, 5, -9],   speed: 0.28, color: '#a855f7' },
]

function FloatShape({ geo, args, pos, speed, color }) {
  const meshRef = useRef()
  const offset = useMemo(() => Math.random() * Math.PI * 2, [])

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    meshRef.current.rotation.x = t * speed * 0.7
    meshRef.current.rotation.y = t * speed
    meshRef.current.rotation.z = t * speed * 0.4
    meshRef.current.position.y = pos[1] + Math.sin(t * 0.4 + offset) * 0.5
  })

  const geometry = useMemo(() => {
    if (geo === 'icosahedron') return new THREE.IcosahedronGeometry(...args)
    if (geo === 'octahedron')  return new THREE.OctahedronGeometry(...args)
    if (geo === 'torus')       return new THREE.TorusGeometry(...args)
    return new THREE.BoxGeometry(1, 1, 1)
  }, [geo, args])

  return (
    <mesh ref={meshRef} position={pos} geometry={geometry}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.6}
        wireframe
        transparent
        opacity={0.7}
      />
    </mesh>
  )
}

export default function FloatingGeometry() {
  return (
    <group>
      {SHAPES.map((shape, i) => (
        <FloatShape key={i} {...shape} />
      ))}
    </group>
  )
}
