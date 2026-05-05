import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Trail } from '@react-three/drei'
import * as THREE from 'three'

// The Wall Jump agent consists of a glowing box that "jumps" periodically
function WallJumpAgent({ agent, isLeader, index }) {
  const meshRef = useRef()
  const jumpOffset = index * Math.PI / 2 // Offset the jump timing for each agent
  
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    
    if (meshRef.current && agent.targetPos) {
      // Move horizontally (X, Z) towards target
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, agent.targetPos[0], 0.1)
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, agent.targetPos[2], 0.1)
      
      // Simulate jumping motion over "walls"
      // Using an absolute sine wave gives a bouncy, parabolic jump feel
      const jumpHeight = Math.abs(Math.sin((t * 3) + jumpOffset)) * 2.5
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, agent.targetPos[1] + jumpHeight, 0.2)
      
      // Add a slight rotation flip during the jump
      if (jumpHeight > 1.0) {
        meshRef.current.rotation.x += 0.05
      } else {
        // Reset rotation smoothly when landing
        meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, 0, 0.1)
      }
    }
  })

  if (!agent.targetPos) return null

  return (
    <group>
      <Trail
        width={1.5}
        length={15}
        color={agent.color}
        attenuation={(t) => t * t}
      >
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.1}>
          <Box ref={meshRef} args={agent.size || [0.8, 0.8, 0.8]} castShadow>
            <meshStandardMaterial 
              color={agent.color} 
              emissive={agent.color} 
              emissiveIntensity={isLeader ? 1.0 : 0.4}
              roughness={0.1}
              metalness={0.8}
            />
          </Box>
        </Float>
      </Trail>

      <Text
        position={[agent.targetPos[0], agent.targetPos[1] + 3.5, agent.targetPos[2]]}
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

function ObstacleWall({ position, color = "#fbbf24" }) {
  return (
    <group position={position}>
      <Box args={[12, 1.5, 0.4]} position={[0, 0.75, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
      </Box>
      {/* Neon rim for the wall */}
      <Box args={[12.1, 0.1, 0.45]} position={[0, 1.5, 0]}>
        <meshBasicMaterial color={color} transparent opacity={0.8} />
      </Box>
    </group>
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

function ObstacleCourse() {
  const wallsRef = useRef()
  
  // Animate the walls to simulate forward momentum of the agents
  useFrame(({ clock }) => {
    if (wallsRef.current) {
      wallsRef.current.position.z = (clock.getElapsedTime() * 5) % 8
    }
  })

  return (
    <group position={[0, -0.01, 0]}>
      {/* Ground Plane */}
      <Plane args={[30, 60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#05060b" metalness={0.8} roughness={0.5} />
      </Plane>
      
      {/* Moving Obstacle Walls */}
      <group ref={wallsRef}>
        {/* We create several walls spaced out */}
        <ObstacleWall position={[0, 0, -16]} color="#0ea5e9" />
        <ObstacleWall position={[0, 0, -8]} color="#ec4899" />
        <ObstacleWall position={[0, 0, 0]} color="#eab308" />
        <ObstacleWall position={[0, 0, 8]} color="#10b981" />
        <ObstacleWall position={[0, 0, 16]} color="#8b5cf6" />
        
        {/* Grid Floor attached to walls for motion illusion */}
        <gridHelper args={[30, 30, '#1e293b', '#0f172a']} position={[0, 0.01, 0]} />
      </group>

      {/* Cyberpunk Track Borders */}
      <Box args={[0.5, 0.5, 60]} position={[-6.25, 0.25, 0]}>
        <meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} />
      </Box>
      <Box args={[0.5, 0.5, 60]} position={[6.25, 0.25, 0]}>
        <meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} />
      </Box>

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.7} 
        scale={30} 
        blur={2} 
        far={6} 
      />
    </group>
  )
}

export function WallJumpSim({ agents, leaderId }) {
  // Constrain target pos X to keep agents inside the track (-5 to 5)
  // For visuals, we can just use the provided agents but dynamically clamp their X in rendering if we wanted to.
  // We'll let them roam naturally as provided by LiveBattleground but their jumping is what matters.

  return (
    <Canvas shadows camera={{ position: [10, 12, 18], fov: 45 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 15, 35]} />
      
      <ambientLight intensity={0.3} />
      <directionalLight position={[-10, 20, 10]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[10, 5, 0]} intensity={2.0} color="#eab308" />
      <pointLight position={[-10, 5, 10]} intensity={1.0} color="#ec4899" />
      
      <Controls />
      <Environment preset="city" />

      <ObstacleCourse />

      {/* Render all agents jumping */}
      {agents.map((agent, index) => (
        <WallJumpAgent key={agent.id} agent={agent} isLeader={agent.id === leaderId} index={index} />
      ))}
    </Canvas>
  )
}
