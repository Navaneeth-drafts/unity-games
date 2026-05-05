import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Sphere, Trail } from '@react-three/drei'
import * as THREE from 'three'

function Agent({ agent, isLeader, isGoalie }) {
  const meshRef = useRef()
  
  // Assign distinct colors based on role
  const roleColor = isGoalie ? '#ef4444' : '#3b82f6' // Red for goalie, Blue for strikers
  
  useFrame(() => {
    if (meshRef.current && agent.targetPos) {
      // If it's a goalie, constrain movement heavily on the Z axis near the goal line (X = -10)
      const targetX = isGoalie ? -10 : agent.targetPos[0]
      const targetZ = isGoalie ? Math.max(-4, Math.min(4, agent.targetPos[2])) : agent.targetPos[2]
      
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, 0.1)
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, targetZ, 0.1)
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, agent.targetPos[1], 0.1)
    }
  })

  if (!agent.targetPos) return null

  return (
    <group>
      <Trail
        width={1.2}
        length={8}
        color={roleColor}
        attenuation={(t) => t * t}
      >
        <Float speed={isGoalie ? 4 : 2} rotationIntensity={0.8} floatIntensity={0.8}>
          <Box ref={meshRef} args={agent.size || [0.8, 0.8, 0.8]} castShadow>
            <meshStandardMaterial 
              color={roleColor} 
              emissive={roleColor} 
              emissiveIntensity={isLeader ? 0.8 : 0.4}
              roughness={0.2}
              metalness={0.8}
            />
          </Box>
        </Float>
      </Trail>
      <Text
        position={[isGoalie ? -10 : agent.targetPos[0], agent.targetPos[1] + 1.8, isGoalie ? agent.targetPos[2] : agent.targetPos[2]]}
        fontSize={0.35}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {isGoalie ? 'GOALIE' : agent.name}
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
      // Spin the ball
      meshRef.current.rotation.x += (meshRef.current.position.z - position[2]) * 0.1
      meshRef.current.rotation.z -= (meshRef.current.position.x - position[0]) * 0.1
    }
  })

  return (
    <Sphere ref={meshRef} args={[0.5, 32, 32]} castShadow position={[0, 0.5, 0]}>
      <meshStandardMaterial 
        color="#fff" 
        emissive="#fff"
        emissiveIntensity={0.5}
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
      autoRotateSpeed={0.8}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

function StrikerPitch() {
  return (
    <group position={[0, -0.01, 0]}>
      {/* Field Base */}
      <Plane args={[26, 18]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#022c15" metalness={0.5} roughness={0.7} />
      </Plane>
      
      {/* Outer Boundary Glow */}
      <Box args={[26.2, 0.2, 18.2]} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.5} />
      </Box>

      {/* Penalty Area Lines */}
      <Box args={[6, 0.02, 10]} position={[-10, 0.01, 0]}>
        <meshBasicMaterial color="#10b981" transparent opacity={0.3} wireframe />
      </Box>

      {/* The Single Goal */}
      <group position={[-12.5, 0, 0]}>
        <Plane args={[2, 6]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <meshBasicMaterial color="#ef4444" transparent opacity={0.2} />
        </Plane>
        {/* Goal Posts */}
        <Box args={[0.2, 2.5, 6.2]} position={[-0.9, 1.25, 0]}>
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.8} />
        </Box>
        {/* Crossbar */}
        <Box args={[1.8, 0.2, 6.2]} position={[0, 2.4, 0]}>
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
        </Box>
      </group>
      
      <gridHelper args={[26, 26, '#064e3b', '#064e3b']} position={[0, 0.02, 0]} />
      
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

export function StrikersVsGoalieSim({ agents, leaderId, ballPos }) {
  // We'll use 4 agents: 1 goalie, 3 strikers
  const activeAgents = agents.slice(0, 4)

  return (
    <Canvas shadows camera={{ position: [10, 15, 20], fov: 45 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 20, 40]} />
      
      <ambientLight intensity={0.3} />
      <spotLight position={[0, 20, 0]} angle={0.8} penumbra={0.5} intensity={1.5} castShadow />
      
      {/* Stadium Lights */}
      <pointLight position={[-12, 10, 0]} intensity={1.5} color="#ef4444" />
      <pointLight position={[10, 10, 8]} intensity={1.0} color="#3b82f6" />
      <pointLight position={[10, 10, -8]} intensity={1.0} color="#3b82f6" />
      
      <Controls />
      <Environment preset="city" />

      <StrikerPitch />

      <Ball position={ballPos} />

      {activeAgents.map((agent, index) => (
        <Agent 
          key={agent.id} 
          agent={agent} 
          isLeader={agent.id === leaderId} 
          isGoalie={index === 0} // First agent acts as the goalie
        />
      ))}
    </Canvas>
  )
}
