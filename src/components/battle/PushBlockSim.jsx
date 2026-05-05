import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, ContactShadows, Float, Environment, Text, Trail } from '@react-three/drei'
import * as THREE from 'three'

function Block({ position }) {
  const meshRef = useRef()
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, position[0], 0.05)
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, position[2], 0.05)
    }
  })

  return (
    <group>
      <Box ref={meshRef} args={[1.5, 1.5, 1.5]} castShadow position={[position[0], 0.75, position[2]]}>
        <meshStandardMaterial 
          color="#f59e0b" 
          emissive="#f59e0b"
          emissiveIntensity={0.5}
          roughness={0.2}
          metalness={0.8}
        />
      </Box>
    </group>
  )
}

function Agent({ agent, isLeader }) {
  const meshRef = useRef()
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, agent.targetPos[0], 0.1)
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, agent.targetPos[2], 0.1)
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, agent.targetPos[1], 0.1)
    }
  })

  return (
    <group>
      <Trail
        width={1.2}
        length={8}
        color={agent.color}
        attenuation={(t) => t * t}
      >
        <Box ref={meshRef} args={[0.8, 0.8, 0.8]} castShadow>
          <meshStandardMaterial 
            color={agent.color} 
            roughness={0.1}
            metalness={0.9}
            emissive={agent.color}
            emissiveIntensity={isLeader ? 0.8 : 0.4}
          />
        </Box>
      </Trail>
      <Text
        position={[agent.targetPos[0], agent.targetPos[1] + 1.5, agent.targetPos[2]]}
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

function GoalArea({ position, color }) {
  return (
    <group position={position}>
      <Plane args={[4, 4]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <meshStandardMaterial color={color} transparent opacity={0.3} />
      </Plane>
      <Box args={[4.2, 0.1, 4.2]} position={[0, -0.05, 0]}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} />
      </Box>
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

function Arena() {
  return (
    <group position={[0, -0.01, 0]}>
      <Plane args={[30, 30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#05060b" metalness={0.8} roughness={0.2} />
      </Plane>
      <gridHelper args={[30, 30, '#1e293b', '#0f172a']} position={[0, 0.02, 0]} />
      
      <Box args={[30.2, 0.5, 0.2]} position={[0, 0.25, -15.1]}><meshStandardMaterial color="#1e293b" emissive="#3b82f6" emissiveIntensity={0.3} /></Box>
      <Box args={[30.2, 0.5, 0.2]} position={[0, 0.25, 15.1]}><meshStandardMaterial color="#1e293b" emissive="#3b82f6" emissiveIntensity={0.3} /></Box>
      <Box args={[0.2, 0.5, 30.2]} position={[-15.1, 0.25, 0]}><meshStandardMaterial color="#1e293b" emissive="#3b82f6" emissiveIntensity={0.3} /></Box>
      <Box args={[0.2, 0.5, 30.2]} position={[15.1, 0.25, 0]}><meshStandardMaterial color="#1e293b" emissive="#3b82f6" emissiveIntensity={0.3} /></Box>

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.6} 
        scale={30} 
        blur={2} 
        far={10} 
      />
    </group>
  )
}

export function PushBlockSim({ agents, leaderId, blockPos }) {
  return (
    <Canvas shadows camera={{ position: [15, 15, 15], fov: 40 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 15, 45]} />
      
      <ambientLight intensity={0.3} />
      <spotLight position={[10, 20, 10]} angle={0.2} penumbra={1} intensity={1.5} castShadow />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#f59e0b" />
      
      <Controls />
      <Environment preset="night" />

      <Arena />
      <GoalArea position={[8, 0, 8]} color="#22c55e" />

      <Block position={blockPos} />

      {agents.map(agent => (
        <Agent key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}
    </Canvas>
  )
}
