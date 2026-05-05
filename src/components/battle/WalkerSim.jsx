import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Trail } from '@react-three/drei'
import * as THREE from 'three'

// The walker agent consists of a body and abstract moving "legs"
function WalkerAgent({ agent, isLeader, index }) {
  const groupRef = useRef()
  const bodyRef = useRef()
  const leftLegRef = useRef()
  const rightLegRef = useRef()
  
  // Arrange them in a line/formation if no strict targetPos is needed, or follow targetPos
  // But for Walker, they are moving forward continuously. Let's make them stay roughly around their target pos,
  // but with a walking bob animation.
  
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    
    if (groupRef.current && agent.targetPos) {
      // Smooth movement to target
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, agent.targetPos[0], 0.1)
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, agent.targetPos[2], 0.1)
      
      // Walking bob effect on Y axis based on time and their index offset
      const bob = Math.sin(t * 8 + index) * 0.2
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, agent.targetPos[1] + bob, 0.2)
      
      // Leg animation
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.position.y = Math.sin(t * 8 + index) * 0.3 - 0.4
        leftLegRef.current.position.z = Math.cos(t * 8 + index) * 0.4
        
        rightLegRef.current.position.y = Math.sin(t * 8 + index + Math.PI) * 0.3 - 0.4
        rightLegRef.current.position.z = Math.cos(t * 8 + index + Math.PI) * 0.4
      }
    }
  })

  if (!agent.targetPos) return null

  return (
    <group ref={groupRef}>
      <Trail
        width={0.8}
        length={10}
        color={agent.color}
        attenuation={(t) => t * t}
      >
        <group>
          {/* Main Body */}
          <Box ref={bodyRef} args={[0.6, 0.8, 0.6]} castShadow position={[0, 0.5, 0]}>
            <meshStandardMaterial 
              color={agent.color} 
              emissive={agent.color} 
              emissiveIntensity={isLeader ? 0.8 : 0.3}
              roughness={0.2}
              metalness={0.8}
            />
          </Box>
          
          {/* Left Leg */}
          <Box ref={leftLegRef} args={[0.2, 0.8, 0.2]} castShadow position={[-0.4, 0, 0]}>
            <meshStandardMaterial color="#334155" metalness={0.8} />
          </Box>
          
          {/* Right Leg */}
          <Box ref={rightLegRef} args={[0.2, 0.8, 0.2]} castShadow position={[0.4, 0, 0]}>
            <meshStandardMaterial color="#334155" metalness={0.8} />
          </Box>
        </group>
      </Trail>

      <Text
        position={[0, 2.2, 0]}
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

function Terrain() {
  const gridRef = useRef()
  
  // Animate the grid to give a sense of continuous forward motion
  useFrame(({ clock }) => {
    if (gridRef.current) {
      gridRef.current.position.z = (clock.getElapsedTime() * 4) % 2
    }
  })

  return (
    <group position={[0, -0.01, 0]}>
      {/* Ground Plane */}
      <Plane args={[40, 40]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.8} />
      </Plane>
      
      {/* Moving Grid to simulate walking forward */}
      <group ref={gridRef}>
        <gridHelper args={[60, 30, '#1e293b', '#1e293b']} position={[0, 0.02, 0]} />
      </group>

      {/* Neon Pathway lines */}
      <Box args={[0.2, 0.05, 40]} position={[-4, 0.02, 0]}>
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.3} />
      </Box>
      <Box args={[0.2, 0.05, 40]} position={[4, 0.02, 0]}>
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.3} />
      </Box>

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.6} 
        scale={20} 
        blur={2.5} 
        far={4.5} 
      />
    </group>
  )
}

export function WalkerSim({ agents, leaderId }) {
  return (
    <Canvas shadows camera={{ position: [0, 8, 16], fov: 45 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 10, 30]} />
      
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0, 5, -10]} intensity={2.0} color="#0ea5e9" />
      <pointLight position={[0, 5, 10]} intensity={1.0} color="#f43f5e" />
      
      <Controls />
      <Environment preset="city" />

      <Terrain />

      {/* Render all 5 agents spread out */}
      {agents.map((agent, index) => (
        <WalkerAgent key={agent.id} agent={agent} isLeader={agent.id === leaderId} index={index} />
      ))}
    </Canvas>
  )
}
