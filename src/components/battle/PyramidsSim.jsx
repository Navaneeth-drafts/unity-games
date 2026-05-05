import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Trail, Cone } from '@react-three/drei'
import * as THREE from 'three'

// The Pyramids Agent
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
        width={1.0}
        length={12}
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

function GlowingPyramid({ position, scale = 1, color = "#eab308" }) {
  const pyramidRef = useRef()
  
  useFrame(({ clock }) => {
    if (pyramidRef.current) {
      // Slow rotation for an ancient, mystical tech vibe
      pyramidRef.current.rotation.y = clock.getElapsedTime() * 0.2
    }
  })

  return (
    <group position={position} scale={scale}>
      <Float speed={1} rotationIntensity={0} floatIntensity={0.2}>
        <Cone ref={pyramidRef} args={[2, 3, 4]} position={[0, 1.5, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} wireframe={false} />
        </Cone>
        {/* Wireframe overlay for cyberpunk effect */}
        <Cone args={[2.05, 3.05, 4]} position={[0, 1.5, 0]}>
          <meshBasicMaterial color={color} transparent opacity={0.3} wireframe={true} />
        </Cone>
      </Float>
      {/* Base glow */}
      <Plane args={[4, 4]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </Plane>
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
      autoRotateSpeed={0.5}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

function DesertArena() {
  return (
    <group position={[0, -0.01, 0]}>
      {/* Desert Floor */}
      <Plane args={[36, 36]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#1c1917" metalness={0.3} roughness={0.9} />
      </Plane>
      
      {/* Golden Grid Floor */}
      <gridHelper args={[36, 36, '#eab308', '#713f12']} position={[0, 0.02, 0]} />

      {/* Cyberpunk Borders */}
      <Box args={[36.5, 0.5, 0.2]} position={[0, 0.25, -18.2]}>
        <meshStandardMaterial color="#eab308" emissive="#eab308" emissiveIntensity={0.2} />
      </Box>
      <Box args={[36.5, 0.5, 0.2]} position={[0, 0.25, 18.2]}>
        <meshStandardMaterial color="#eab308" emissive="#eab308" emissiveIntensity={0.2} />
      </Box>
      <Box args={[0.2, 0.5, 36.5]} position={[-18.2, 0.25, 0]}>
        <meshStandardMaterial color="#eab308" emissive="#eab308" emissiveIntensity={0.2} />
      </Box>
      <Box args={[0.2, 0.5, 36.5]} position={[18.2, 0.25, 0]}>
        <meshStandardMaterial color="#eab308" emissive="#eab308" emissiveIntensity={0.2} />
      </Box>

      {/* Pyramids */}
      <GlowingPyramid position={[0, 0, 0]} scale={2} color="#eab308" />
      <GlowingPyramid position={[-10, 0, -10]} scale={1.2} color="#f59e0b" />
      <GlowingPyramid position={[10, 0, 10]} scale={1.2} color="#f59e0b" />
      <GlowingPyramid position={[-10, 0, 10]} scale={0.8} color="#fbbf24" />
      <GlowingPyramid position={[10, 0, -10]} scale={0.8} color="#fbbf24" />

      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.8} 
        scale={40} 
        blur={2} 
        far={6} 
      />
    </group>
  )
}

export function PyramidsSim({ agents, leaderId }) {
  return (
    <Canvas shadows camera={{ position: [16, 16, 24], fov: 45 }}>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 20, 50]} />
      
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} color="#fef3c7" />
      
      {/* Desert Ambient Lighting */}
      <pointLight position={[0, 10, 0]} intensity={1.5} color="#eab308" />
      <pointLight position={[-15, 5, -15]} intensity={0.5} color="#d97706" />
      <pointLight position={[15, 5, 15]} intensity={0.5} color="#d97706" />
      
      <Controls />
      <Environment preset="city" />

      <DesertArena />

      {/* Render agents */}
      {agents.map((agent) => (
        <Agent key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}
    </Canvas>
  )
}
