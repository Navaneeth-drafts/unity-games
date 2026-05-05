import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Trail } from '@react-three/drei'
import * as THREE from 'three'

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
        width={1}
        length={8}
        color={agent.color}
        attenuation={(t) => t * t}
      >
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <Box ref={meshRef} args={agent.size} castShadow>
            <meshStandardMaterial 
              color={agent.color} 
              emissive={agent.color} 
              emissiveIntensity={isLeader ? 1.0 : 0.4}
              roughness={0.1}
              metalness={0.9}
            />
          </Box>
        </Float>
      </Trail>
      <Text
        position={[agent.targetPos[0], agent.targetPos[1] + 1.8, agent.targetPos[2]]}
        fontSize={0.4}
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
  const { gl } = useThree()
  const controlsRef = useRef()

  return (
    <OrbitControls 
      ref={controlsRef}
      enableZoom={true} 
      enablePan={false} 
      autoRotate={true}
      autoRotateSpeed={1.2}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

export function BattleSim({ agents, leaderId }) {
  return (
    <Canvas shadows camera={{ position: [12, 12, 12], fov: 40 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 15, 30]} />
      
      <ambientLight intensity={0.2} />
      <spotLight position={[10, 20, 10]} angle={0.2} penumbra={1} intensity={1.5} castShadow />
      <pointLight position={[-10, 5, -10]} intensity={1.5} color="#8b5cf6" />
      <pointLight position={[10, 5, 10]} intensity={1} color="#0ea5e9" />
      
      <Controls />
      
      <Environment preset="city" />

      <group position={[0, -0.01, 0]}>
        <Plane args={[18, 18]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <meshStandardMaterial color="#0a0c12" metalness={0.8} roughness={0.2} />
        </Plane>
        <gridHelper args={[18, 18, '#1e293b', '#0f172a']} position={[0, 0.02, 0]} />
        
        <ContactShadows 
          position={[0, 0.01, 0]} 
          opacity={0.6} 
          scale={20} 
          blur={2.5} 
          far={4.5} 
        />
      </group>

      {/* Cyberpunk Borders */}
      <Box args={[18.5, 0.5, 0.2]} position={[0, 0.25, -9.2]}><meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} /></Box>
      <Box args={[18.5, 0.5, 0.2]} position={[0, 0.25, 9.2]}><meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} /></Box>
      <Box args={[0.2, 0.5, 18.5]} position={[-9.2, 0.25, 0]}><meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} /></Box>
      <Box args={[0.2, 0.5, 18.5]} position={[9.2, 0.25, 0]}><meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} /></Box>

      {agents.map(agent => (
        <Agent key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}
    </Canvas>
  )
}
