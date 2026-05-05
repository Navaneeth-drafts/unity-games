import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Sphere, Float, Trail } from '@react-three/drei'
import * as THREE from 'three'

function WormSegment({ position, color, size = 0.4, isHead = false }) {
  const meshRef = useRef()
  
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.copy(position)
      if (isHead) {
        meshRef.current.scale.setScalar(1 + Math.sin(clock.getElapsedTime() * 5) * 0.1)
      }
    }
  })

  return (
    <Sphere ref={meshRef} args={[size, 16, 16]} castShadow>
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={isHead ? 1 : 0.4}
        roughness={0.1}
        metalness={0.8}
      />
    </Sphere>
  )
}

function Worm({ agent, isLeader }) {
  // Worm state is managed by the parent, but we can interpolate locally if needed.
  // For simplicity, we just render the segments provided in the agent data.
  const segments = agent.segments || []

  return (
    <group>
      {segments.map((pos, i) => (
        <WormSegment 
          key={i} 
          position={new THREE.Vector3(...pos)} 
          color={agent.color} 
          size={0.4 - (i * 0.02)} 
          isHead={i === 0}
        />
      ))}
      {segments.length > 0 && (
        <Text
          position={[segments[0][0], segments[0][1] + 1.2, segments[0][2]]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {agent.name}
        </Text>
      )}
    </group>
  )
}

function FoodItem({ position }) {
  const meshRef = useRef()
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.y = 0.5 + Math.sin(clock.getElapsedTime() * 4 + position[0]) * 0.2
    }
  })
  return (
    <Sphere ref={meshRef} args={[0.15, 8, 8]} position={position}>
      <meshBasicMaterial color="#ffffff" />
      <pointLight intensity={0.5} color="#ffffff" />
    </Sphere>
  )
}

function Arena() {
  return (
    <group position={[0, -0.01, 0]}>
      <Plane args={[24, 24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#05060b" metalness={0.8} roughness={0.2} />
      </Plane>
      <gridHelper args={[24, 24, '#1e293b', '#0f172a']} position={[0, 0.02, 0]} />
      
      {/* Glow Borders */}
      <Box args={[24.2, 0.2, 0.2]} position={[0, 0.1, -12.1]}><meshBasicMaterial color="#3b82f6" /></Box>
      <Box args={[24.2, 0.2, 0.2]} position={[0, 0.1, 12.1]}><meshBasicMaterial color="#3b82f6" /></Box>
      <Box args={[0.2, 0.2, 24.2]} position={[-12.1, 0.1, 0]}><meshBasicMaterial color="#3b82f6" /></Box>
      <Box args={[0.2, 0.2, 24.2]} position={[12.1, 0.1, 0]}><meshBasicMaterial color="#3b82f6" /></Box>

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.4} 
        scale={30} 
        blur={2} 
        far={4.5} 
      />
    </group>
  )
}

function Controls() {
  return (
    <OrbitControls 
      enableZoom={true} 
      enablePan={false} 
      autoRotate={true}
      autoRotateSpeed={0.5}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

export function WormSim({ agents, leaderId, food }) {
  return (
    <Canvas shadows camera={{ position: [15, 15, 15], fov: 40 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 15, 40]} />
      
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#3b82f6" />
      <pointLight position={[-10, 10, -10]} intensity={1} color="#8b5cf6" />
      <spotLight position={[0, 20, 0]} angle={0.5} penumbra={1} intensity={2} castShadow />
      
      <Controls />
      <Environment preset="night" />

      <Arena />

      {food.map((pos, index) => (
        <FoodItem key={index} position={pos} />
      ))}

      {agents.map((agent) => (
        <Worm key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}
    </Canvas>
  )
}
