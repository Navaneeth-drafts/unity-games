import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Sphere, Trail } from '@react-three/drei'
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
      <Trail
        width={1.2}
        length={8}
        color={agent.color}
        attenuation={(t) => t * t}
      >
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <Box ref={meshRef} args={agent.size || [0.8, 0.8, 0.8]} castShadow>
            <meshStandardMaterial 
              color={agent.color} 
              emissive={agent.color} 
              emissiveIntensity={isLeader ? 0.8 : 0.4}
              roughness={0.2}
              metalness={0.8}
            />
          </Box>
        </Float>
      </Trail>
      <Text
        position={[agent.targetPos[0], agent.targetPos[1] + 1.8, agent.targetPos[2]]}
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

function FoodItem({ position, color = "#22c55e" }) {
  const meshRef = useRef()
  
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.position.y = 0.5 + Math.sin(clock.getElapsedTime() * 2 + position[0]) * 0.2
      meshRef.current.rotation.y += 0.02
    }
  })

  return (
    <Sphere ref={meshRef} args={[0.3, 16, 16]} position={position} castShadow>
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={0.5}
        roughness={0.1}
        metalness={0.8}
      />
    </Sphere>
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
      autoRotateSpeed={0.8}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

function Arena() {
  return (
    <group position={[0, -0.01, 0]}>
      {/* Field Base */}
      <Plane args={[20, 20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#05060b" metalness={0.6} roughness={0.4} />
      </Plane>
      
      {/* Grid Lines */}
      <gridHelper args={[20, 20, '#1e293b', '#0f172a']} position={[0, 0.02, 0]} />

      {/* Cyberpunk Borders */}
      <Box args={[20.2, 0.5, 0.2]} position={[0, 0.25, -10.1]}><meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} /></Box>
      <Box args={[20.2, 0.5, 0.2]} position={[0, 0.25, 10.1]}><meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} /></Box>
      <Box args={[0.2, 0.5, 20.2]} position={[-10.1, 0.25, 0]}><meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} /></Box>
      <Box args={[0.2, 0.5, 20.2]} position={[10.1, 0.25, 0]}><meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} /></Box>

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.6} 
        scale={25} 
        blur={2} 
        far={4.5} 
      />
    </group>
  )
}

export function FoodCollectorSim({ agents, leaderId, foodItems }) {
  return (
    <Canvas shadows camera={{ position: [12, 12, 12], fov: 40 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 15, 35]} />
      
      <ambientLight intensity={0.3} />
      <spotLight position={[10, 20, 10]} angle={0.2} penumbra={1} intensity={1.5} castShadow />
      <pointLight position={[-10, 5, -10]} intensity={1.5} color="#22c55e" />
      
      <Controls />
      <Environment preset="city" />

      <Arena />

      {foodItems.map((food, index) => (
        <FoodItem key={index} position={food.position} color={food.color} />
      ))}

      {agents.map((agent) => (
        <Agent key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}
    </Canvas>
  )
}
