import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Trail } from '@react-three/drei'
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

function SortingZone({ position, color, label }) {
  return (
    <group position={position}>
      <Plane args={[4, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color={color} transparent opacity={0.2} metalness={0.8} roughness={0.2} />
      </Plane>
      <Box args={[4.2, 0.1, 4.2]} position={[0, -0.05, 0]}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </Box>
      <Text
        position={[0, 0.1, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.5}
        color="white"
        fontMono
      >
        {label}
      </Text>
    </group>
  )
}

function SortingItem({ position, color }) {
  const meshRef = useRef()
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01
      meshRef.current.rotation.x += 0.005
    }
  })
  return (
    <Box ref={meshRef} args={[0.5, 0.5, 0.5]} position={position} castShadow>
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={0.5}
        roughness={0.1}
        metalness={0.8}
      />
    </Box>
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
      autoRotateSpeed={0.5}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

function Arena() {
  return (
    <group position={[0, -0.01, 0]}>
      <Plane args={[24, 24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.5} />
      </Plane>
      <gridHelper args={[24, 24, '#334155', '#1e293b']} position={[0, 0.02, 0]} />
      
      <SortingZone position={[-8, 0.05, -8]} color="#ef4444" label="RED_ZONE" />
      <SortingZone position={[8, 0.05, -8]} color="#3b82f6" label="BLUE_ZONE" />
      <SortingZone position={[0, 0.05, 8]} color="#10b981" label="GREEN_ZONE" />

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.6} 
        scale={30} 
        blur={2.4} 
        far={5} 
      />
    </group>
  )
}

export function SorterSim({ agents, leaderId, items }) {
  return (
    <Canvas shadows camera={{ position: [15, 15, 15], fov: 40 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 15, 40]} />
      
      <ambientLight intensity={0.2} />
      <spotLight position={[0, 20, 0]} angle={0.5} penumbra={1} intensity={1.5} castShadow />
      <pointLight position={[-10, 10, -10]} intensity={1} color="#ef4444" />
      <pointLight position={[10, 10, -10]} intensity={1} color="#3b82f6" />
      <pointLight position={[0, 10, 10]} intensity={1} color="#10b981" />
      
      <Controls />
      <Environment preset="night" />

      <Arena />

      {items.map((item, index) => (
        <SortingItem key={index} position={item.position} color={item.color} />
      ))}

      {agents.map((agent) => (
        <Agent key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}
    </Canvas>
  )
}
