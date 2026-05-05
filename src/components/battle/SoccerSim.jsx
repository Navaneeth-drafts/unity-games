import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Sphere, Trail } from '@react-three/drei'
import * as THREE from 'three'

function Agent({ agent, isLeader, index }) {
  const meshRef = useRef()
  
  // Hardcode 2 colors to form "teams" if they aren't explicitly assigned
  // E.g. indices 0 and 1 = Blue Team, indices 2 and 3 = Orange Team
  const teamColor = index < 2 ? '#3b82f6' : '#f97316'
  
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
        length={6}
        color={teamColor}
        attenuation={(t) => t * t}
      >
        <Float speed={3} rotationIntensity={0.8} floatIntensity={0.8}>
          <Box ref={meshRef} args={agent.size || [0.8, 0.8, 0.8]} castShadow>
            <meshStandardMaterial 
              color={teamColor} 
              emissive={teamColor} 
              emissiveIntensity={isLeader ? 0.8 : 0.3}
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

function Ball({ position }) {
  const meshRef = useRef()
  
  useFrame(() => {
    if (meshRef.current && position) {
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, position[0], 0.15)
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, position[2], 0.15)
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, position[1], 0.15)
      // Spin the ball as it moves
      meshRef.current.rotation.x += (meshRef.current.position.z - position[2]) * 0.1
      meshRef.current.rotation.z -= (meshRef.current.position.x - position[0]) * 0.1
    }
  })

  return (
    <Sphere ref={meshRef} args={[0.5, 32, 32]} castShadow position={[0, 0.5, 0]}>
      <meshStandardMaterial 
        color="#fff" 
        emissive="#fff"
        emissiveIntensity={0.4}
        roughness={0.1}
        metalness={0.8}
        wireframe={true}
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
      autoRotateSpeed={1.0}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

function SoccerPitch() {
  return (
    <group position={[0, -0.01, 0]}>
      {/* Field Base */}
      <Plane args={[24, 16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#022c15" metalness={0.4} roughness={0.8} />
      </Plane>
      
      {/* Outer Boundary Glow */}
      <Box args={[24.2, 0.2, 16.2]} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.5} />
      </Box>

      {/* Center Circle & Line */}
      <Plane args={[4, 4]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <meshBasicMaterial color="#10b981" transparent opacity={0.2} />
      </Plane>
      <Box args={[0.1, 0.02, 16]} position={[0, 0.01, 0]}>
        <meshBasicMaterial color="#10b981" transparent opacity={0.6} />
      </Box>

      {/* Goals */}
      {/* Team A (Left / Blue) */}
      <group position={[-11.5, 0, 0]}>
        <Plane args={[2, 4]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.3} />
        </Plane>
        {/* Goal Posts */}
        <Box args={[0.2, 2, 4.2]} position={[-0.9, 1, 0]}>
          <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.8} />
        </Box>
      </group>

      {/* Team B (Right / Orange) */}
      <group position={[11.5, 0, 0]}>
        <Plane args={[2, 4]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <meshBasicMaterial color="#f97316" transparent opacity={0.3} />
        </Plane>
        {/* Goal Posts */}
        <Box args={[0.2, 2, 4.2]} position={[0.9, 1, 0]}>
          <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.8} />
        </Box>
      </group>
      
      <gridHelper args={[24, 24, '#064e3b', '#064e3b']} position={[0, 0.02, 0]} />
      
      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.8} 
        scale={30} 
        blur={2} 
        far={5} 
      />
    </group>
  )
}

export function SoccerSim({ agents, leaderId, ballPos }) {
  // Use first 4 agents for the 2v2 simulation
  const soccerAgents = agents.slice(0, 4)

  return (
    <Canvas shadows camera={{ position: [0, 15, 20], fov: 45 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 20, 40]} />
      
      <ambientLight intensity={0.3} />
      <spotLight position={[0, 20, 0]} angle={0.8} penumbra={0.5} intensity={1.5} castShadow />
      
      {/* Stadium Lights */}
      <pointLight position={[-12, 10, -8]} intensity={1.0} color="#3b82f6" />
      <pointLight position={[12, 10, 8]} intensity={1.0} color="#f97316" />
      
      <Controls />
      <Environment preset="city" />

      <SoccerPitch />

      <Ball position={ballPos} />

      {soccerAgents.map((agent, index) => (
        <Agent key={agent.id} agent={agent} isLeader={agent.id === leaderId} index={index} />
      ))}
    </Canvas>
  )
}
