import { useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useInView } from '../../hooks/useInView'

function Orb({ position, color, scale = 1, speed = 1 }) {
  const ref = useRef()
  const offset = useRef(Math.random() * Math.PI * 2)

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime * speed
    ref.current.position.y = position[1] + Math.sin(t * 0.5 + offset.current) * 0.6
    ref.current.position.x = position[0] + Math.cos(t * 0.3 + offset.current) * 0.3
    ref.current.rotation.y = t * 0.4
  })

  return (
    <mesh ref={ref} position={position} scale={scale}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.8}
        roughness={0.1}
        metalness={0.9}
        transparent
        opacity={0.7}
      />
    </mesh>
  )
}

const ORBS = [
  { position: [-4, 0, 0],  color: '#7c3aed', scale: 0.6, speed: 0.8 },
  { position: [4,  1, -2], color: '#00d4ff', scale: 0.8, speed: 0.6 },
  { position: [0, -2, -1], color: '#ff2d78', scale: 0.5, speed: 1.0 },
  { position: [3, -3, 1],  color: '#a855f7', scale: 0.4, speed: 1.2 },
  { position: [-3, 3, -2], color: '#00d4ff', scale: 0.35, speed: 0.9 },
]

export default function FloatingOrbsCanvas() {
  const { ref, inView } = useInView({ threshold: 0 })

  return (
    <div ref={ref} className="absolute inset-0 w-full h-full pointer-events-none">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={inView ? 'always' : 'never'}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.2} />
          <pointLight position={[5, 5, 5]} intensity={2} color="#7c3aed" />
          <pointLight position={[-5, -5, 5]} intensity={2} color="#00d4ff" />
          {ORBS.map((orb, i) => <Orb key={i} {...orb} />)}
        </Suspense>
      </Canvas>
    </div>
  )
}
