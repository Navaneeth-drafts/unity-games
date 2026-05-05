import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Sphere, Octahedron, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

function Agent({ agent, isLeader }) {
  const meshRef = useRef()
  
  useFrame(() => {
    if (meshRef.current && agent.targetPos) {
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, agent.targetPos[0], 0.1)
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, agent.targetPos[2], 0.1)
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, agent.targetPos[1], 0.1)
    }
  })

  if (!agent.targetPos) return null

  return (
    <group>
      <Float speed={4} rotationIntensity={1} floatIntensity={1}>
        <Box ref={meshRef} args={agent.size || [0.6, 0.6, 0.6]} castShadow>
          <meshStandardMaterial 
            color={agent.color} 
            emissive={agent.color} 
            emissiveIntensity={isLeader ? 1 : 0.5}
            roughness={0}
            metalness={1}
          />
        </Box>
      </Float>
      <Text
        position={[agent.targetPos[0], agent.targetPos[1] + 1.2, agent.targetPos[2]]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {agent.name}
      </Text>
    </group>
  )
}

function Gem({ position, type, color }) {
  const meshRef = useRef()
  
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.5
      meshRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2 + position[0]) * 0.1
    }
  })

  const GemShape = useMemo(() => {
    switch (type) {
      case 0: return Sphere
      case 1: return Box
      case 2: return Octahedron
      default: return Box
    }
  }, [type])

  return (
    <GemShape ref={meshRef} args={type === 2 ? [0.4, 0] : [0.4]} position={position} castShadow>
      <MeshDistortMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={0.8}
        speed={2}
        distort={0.2}
        roughness={0}
        metalness={1}
      />
    </GemShape>
  )
}

function Controls() {
  const controlsRef = useRef()
  return (
    <OrbitControls 
      ref={controlsRef}
      enableZoom={true} 
      enablePan={false} 
      autoRotate={true}
      autoRotateSpeed={0.4}
      maxPolarAngle={Math.PI / 2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

function GridBoard() {
  return (
    <group position={[0, -0.01, 0]}>
      <Plane args={[12, 12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#020617" metalness={0.8} roughness={0.2} />
      </Plane>
      <gridHelper args={[10, 10, '#1e293b', '#0f172a']} position={[0, 0.02, 0]} />
      
      {/* Decorative corners */}
      <Box args={[11, 0.1, 0.1]} position={[0, 0.05, 5.5]}><meshBasicMaterial color="#334155" /></Box>
      <Box args={[11, 0.1, 0.1]} position={[0, 0.05, -5.5]}><meshBasicMaterial color="#334155" /></Box>
      <Box args={[0.1, 0.1, 11]} position={[5.5, 0.05, 0]}><meshBasicMaterial color="#334155" /></Box>
      <Box args={[0.1, 0.1, 11]} position={[-5.5, 0.05, 0]}><meshBasicMaterial color="#334155" /></Box>

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.6} 
        scale={15} 
        blur={2} 
        far={4} 
      />
    </group>
  )
}

export function Match3Sim({ agents, leaderId, grid }) {
  return (
    <Canvas shadows camera={{ position: [8, 8, 8], fov: 45 }}>
      <color attach="background" args={['#020617']} />
      <fog attach="fog" args={['#020617', 10, 30]} />
      
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#8b5cf6" />
      <pointLight position={[-10, 10, -10]} intensity={1.5} color="#ec4899" />
      <spotLight position={[0, 15, 0]} angle={0.3} penumbra={1} intensity={2} castShadow />
      
      <Controls />
      <Environment preset="night" />

      <GridBoard />

      {grid.map((gem, index) => (
        <Gem key={index} position={gem.position} type={gem.type} color={gem.color} />
      ))}

      {agents.map((agent) => (
        <Agent key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}
    </Canvas>
  )
}
