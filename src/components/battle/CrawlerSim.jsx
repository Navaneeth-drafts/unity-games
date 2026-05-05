import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Sphere } from '@react-three/drei'
import * as THREE from 'three'

function Leg({ position, targetPos, color }) {
  const meshRef = useRef()
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const t = clock.getElapsedTime() * 5
      const offset = Math.sin(t + position[0]) * 0.2
      meshRef.current.position.set(
        position[0] + Math.cos(t + position[0]) * 0.1,
        0.2 + (offset > 0 ? offset : 0),
        position[2] + Math.sin(t + position[0]) * 0.1
      )
    }
  })
  return (
    <Box ref={meshRef} args={[0.15, 0.4, 0.15]}>
      <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
    </Box>
  )
}

function CrawlerAgent({ agent, isLeader }) {
  const groupRef = useRef()
  
  useFrame(() => {
    if (groupRef.current && agent.targetPos) {
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, agent.targetPos[0], 0.1)
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, agent.targetPos[2], 0.1)
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, agent.targetPos[1], 0.1)
    }
  })

  if (!agent.targetPos) return null

  return (
    <group ref={groupRef}>
      {/* Body */}
      <Box args={[0.8, 0.3, 0.8]} position={[0, 0.4, 0]} castShadow>
        <meshStandardMaterial 
          color={agent.color} 
          emissive={agent.color} 
          emissiveIntensity={isLeader ? 0.8 : 0.4}
          roughness={0.1}
          metalness={0.9}
        />
      </Box>
      
      {/* Head */}
      <Box args={[0.4, 0.2, 0.4]} position={[0.5, 0.45, 0]}>
        <meshStandardMaterial color={agent.color} emissive={agent.color} emissiveIntensity={1} />
      </Box>

      {/* Legs */}
      <Leg position={[-0.4, 0, -0.4]} color={agent.color} />
      <Leg position={[0.4, 0, -0.4]} color={agent.color} />
      <Leg position={[-0.4, 0, 0.4]} color={agent.color} />
      <Leg position={[0.4, 0, 0.4]} color={agent.color} />

      <Text
        position={[0, 1.5, 0]}
        fontSize={0.35}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {agent.name}
      </Text>
    </group>
  )
}

function Controls() {
  return (
    <OrbitControls 
      enableZoom={true} 
      enablePan={false} 
      autoRotate={true}
      autoRotateSpeed={0.6}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

function Arena() {
  return (
    <group position={[0, -0.01, 0]}>
      <Plane args={[20, 20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#05060b" metalness={0.7} roughness={0.3} />
      </Plane>
      <gridHelper args={[20, 20, '#1e293b', '#0f172a']} position={[0, 0.02, 0]} />
      
      <Box args={[20.2, 0.5, 0.2]} position={[0, 0.25, -10.1]}><meshStandardMaterial color="#1e293b" emissive="#3b82f6" emissiveIntensity={0.2} /></Box>
      <Box args={[20.2, 0.5, 0.2]} position={[0, 0.25, 10.1]}><meshStandardMaterial color="#1e293b" emissive="#3b82f6" emissiveIntensity={0.2} /></Box>
      <Box args={[0.2, 0.5, 20.2]} position={[-10.1, 0.25, 0]}><meshStandardMaterial color="#1e293b" emissive="#3b82f6" emissiveIntensity={0.2} /></Box>
      <Box args={[0.2, 0.5, 20.2]} position={[10.1, 0.25, 0]}><meshStandardMaterial color="#1e293b" emissive="#3b82f6" emissiveIntensity={0.2} /></Box>

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.6} 
        scale={25} 
        blur={2} 
        far={4} 
      />
    </group>
  )
}

export function CrawlerSim({ agents, leaderId }) {
  return (
    <Canvas shadows camera={{ position: [10, 10, 10], fov: 40 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 10, 30]} />
      
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#3b82f6" />
      <spotLight position={[-10, 20, 10]} angle={0.15} penumbra={1} intensity={2} castShadow />
      
      <Controls />
      <Environment preset="night" />

      <Arena />

      {agents.map((agent) => (
        <CrawlerAgent key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}
    </Canvas>
  )
}
