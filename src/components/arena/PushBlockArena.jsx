/**
 * PushBlockArena — Pure Three.js renderer for PushBlock game state.
 *
 * Receives gameState as a prop (from WebSocket). Renders:
 *  - Dynamic shrinking platform with danger ring
 *  - Goal zone (glowing green)
 *  - Giant block (brown, tilts with velocity, flees agents)
 *  - Agent cubes (colored, trails, labels, fall animation on elimination)
 *  - Border walls that reposition with platform size
 *
 * NO game logic here — all state comes from the backend via WebSocket.
 */
import { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Trail,
} from '@react-three/drei'
import * as THREE from 'three'

// ---------------------------------------------------------------------------
// Lerp helper
// ---------------------------------------------------------------------------
function lerpVal(current, target, t) {
  return current + (target - current) * t
}

// ---------------------------------------------------------------------------
// Goal Zone — glowing green circle, pulsing
// ---------------------------------------------------------------------------
function GoalZone({ position }) {
  const meshRef = useRef()
  const lightRef = useRef()

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const t = clock.getElapsedTime()
    const pulse = 0.3 + Math.sin(t * 2.5) * 0.3
    meshRef.current.material.emissiveIntensity = pulse
    meshRef.current.material.opacity = 0.35 + Math.sin(t * 2.5) * 0.15
    if (lightRef.current) {
      lightRef.current.intensity = 1.0 + Math.sin(t * 3.0) * 0.5
    }
  })

  return (
    <group position={[position[0], 0.02, position[2]]}>
      {/* Glowing circle on the floor */}
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.2, 48]} />
        <meshStandardMaterial
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={0.6}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Outer ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[1.1, 1.3, 48]} />
        <meshStandardMaterial
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={0.8}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Point light */}
      <pointLight ref={lightRef} position={[0, 1.5, 0]} color="#00ff88" intensity={1.5} distance={6} />

      {/* Label */}
      <Text
        position={[0, 1.8, 0]}
        fontSize={0.5}
        color="#00ff88"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        GOAL
      </Text>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Giant Block — brown, tilts with velocity
// ---------------------------------------------------------------------------
function GiantBlock({ position, velocity, mass }) {
  const meshRef = useRef()
  const displayPos = useRef([0, 0.75, 0])

  useFrame(() => {
    if (!meshRef.current) return
    displayPos.current[0] = lerpVal(displayPos.current[0], position[0], 0.12)
    displayPos.current[1] = lerpVal(displayPos.current[1], 0.75, 0.12)
    displayPos.current[2] = lerpVal(displayPos.current[2], position[2], 0.12)

    meshRef.current.position.set(...displayPos.current)

    // Tilt based on velocity
    meshRef.current.rotation.x = (velocity?.[2] || 0) * 0.3
    meshRef.current.rotation.z = -(velocity?.[0] || 0) * 0.3
  })

  const scale = 0.7 + (mass || 1) * 0.2  // bigger mass → bigger block

  return (
    <group>
      <Box ref={meshRef} args={[scale, scale, scale]} castShadow>
        <meshStandardMaterial
          color="#8B4513"
          emissive="#8B4513"
          emissiveIntensity={0.3}
          roughness={0.4}
          metalness={0.6}
        />
      </Box>
      <Text
        position={[displayPos.current[0], displayPos.current[1] + scale / 2 + 0.6, displayPos.current[2]]}
        fontSize={0.3}
        color="#ffaa66"
        anchorX="center"
        anchorY="middle"
      >
        {`BLOCK (${(mass || 1).toFixed(1)}kg)`}
      </Text>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Agent Cube — with trail, elimination fall animation
// ---------------------------------------------------------------------------
function AgentCube({ agent, isLeader }) {
  const meshRef = useRef()
  const displayPos = useRef([...agent.position])
  const [fallen, setFallen] = useState(false)
  const fallY = useRef(0.5)
  const fallScale = useRef(1)

  useFrame((_, delta) => {
    if (!meshRef.current) return

    if (!agent.alive && !fallen) {
      // Fall animation
      fallY.current -= delta * 4.0
      fallScale.current = Math.max(0, fallScale.current - delta * 1.5)
      meshRef.current.position.y = fallY.current
      meshRef.current.scale.setScalar(fallScale.current)
      if (fallScale.current <= 0) setFallen(true)
    } else if (agent.alive) {
      displayPos.current[0] = lerpVal(displayPos.current[0], agent.position[0], 0.12)
      displayPos.current[1] = lerpVal(displayPos.current[1], agent.position[1], 0.12)
      displayPos.current[2] = lerpVal(displayPos.current[2], agent.position[2], 0.12)
      meshRef.current.position.set(...displayPos.current)
    }
  })

  if (fallen) return null

  const sz = agent.size || 0.8

  return (
    <group>
      <Trail
        width={1}
        length={8}
        color={agent.color}
        attenuation={(t) => t * t}
      >
        <Float speed={agent.alive ? 2 : 0} rotationIntensity={0.3} floatIntensity={0.3}>
          <Box ref={meshRef} args={[sz, sz, sz]} castShadow>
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
      {agent.alive && (
        <Text
          position={[displayPos.current[0], displayPos.current[1] + 1.2, displayPos.current[2]]}
          fontSize={0.35}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {agent.name}
        </Text>
      )}
    </group>
  )
}

// ---------------------------------------------------------------------------
// Elimination Shockwave Ring
// ---------------------------------------------------------------------------
function EliminationRing({ position }) {
  const meshRef = useRef()
  const [done, setDone] = useState(false)
  const scale = useRef(0.5)
  const opacity = useRef(1.0)

  useFrame((_, delta) => {
    if (!meshRef.current || done) return
    scale.current += delta * 8
    opacity.current = Math.max(0, opacity.current - delta * 2.5)
    meshRef.current.scale.setScalar(scale.current)
    meshRef.current.material.opacity = opacity.current
    if (opacity.current <= 0) setDone(true)
  })

  if (done) return null

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[position[0], 0.05, position[2]]}>
      <ringGeometry args={[0.8, 1.2, 32]} />
      <meshStandardMaterial
        color="#ff3300"
        emissive="#ff3300"
        emissiveIntensity={2}
        transparent
        opacity={1}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

// ---------------------------------------------------------------------------
// Dynamic Platform with Danger Ring
// ---------------------------------------------------------------------------
function DynamicPlatform({ radius }) {
  const displayRadius = useRef(9.0)
  const dangerRef = useRef()

  useFrame(({ clock }) => {
    displayRadius.current = lerpVal(displayRadius.current, radius, 0.06)
    if (dangerRef.current) {
      const t = clock.getElapsedTime()
      dangerRef.current.material.emissiveIntensity = 0.5 + Math.sin(t * 3) * 0.3
    }
  })

  const r = displayRadius.current
  const planeSize = r * 2

  return (
    <group position={[0, -0.01, 0]}>
      {/* Main platform floor */}
      <Plane args={[planeSize, planeSize]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#0a0c12" metalness={0.8} roughness={0.2} />
      </Plane>

      {/* Grid */}
      <gridHelper
        args={[planeSize, Math.max(4, Math.round(planeSize)), '#1e293b', '#0f172a']}
        position={[0, 0.02, 0]}
      />

      {/* Danger ring at platform edge */}
      <mesh ref={dangerRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[r - 0.5, r + 0.3, 64]} />
        <meshStandardMaterial
          color="#ff3300"
          emissive="#ff2200"
          emissiveIntensity={0.8}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.6} scale={20} blur={2.5} far={4.5} />

      {/* Border walls — reposition dynamically */}
      <Box args={[planeSize + 0.5, 0.5, 0.2]} position={[0, 0.25, -r - 0.1]}>
        <meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} />
      </Box>
      <Box args={[planeSize + 0.5, 0.5, 0.2]} position={[0, 0.25, r + 0.1]}>
        <meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} />
      </Box>
      <Box args={[0.2, 0.5, planeSize + 0.5]} position={[-r - 0.1, 0.25, 0]}>
        <meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} />
      </Box>
      <Box args={[0.2, 0.5, planeSize + 0.5]} position={[r + 0.1, 0.25, 0]}>
        <meshStandardMaterial color="#1e293b" emissive="#1e293b" emissiveIntensity={0.5} />
      </Box>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Camera Controls
// ---------------------------------------------------------------------------
function Controls() {
  return (
    <OrbitControls
      enableZoom
      enablePan={false}
      autoRotate
      autoRotateSpeed={0.8}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

// ---------------------------------------------------------------------------
// Scene — composes all 3D elements from gameState
// ---------------------------------------------------------------------------
function Scene({ gameState }) {
  const agents = gameState?.agents ? Object.values(gameState.agents) : []
  const block = gameState?.block
  const goal = gameState?.goal
  const platformRadius = gameState?.platform_radius ?? 9.0
  const elimEvents = gameState?.elimination_events || []

  // Track elimination shockwaves
  const [shockwaves, setShockwaves] = useState([])

  useEffect(() => {
    if (elimEvents.length > 0) {
      const newWaves = elimEvents.map((e) => {
        const agent = gameState.agents[e.agent_id]
        return {
          id: `${e.agent_id}_${e.tick}`,
          position: agent?.position || [0, 0, 0],
        }
      })
      setShockwaves((prev) => [...prev, ...newWaves])
    }
  }, [gameState?.tick])

  // Find leader
  const sorted = [...agents].sort((a, b) => (b.score || 0) - (a.score || 0))
  const leaderId = sorted[0]?.id

  return (
    <>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 15, 35]} />

      <ambientLight intensity={0.2} />
      <spotLight position={[10, 20, 10]} angle={0.2} penumbra={1} intensity={1.5} castShadow />
      <pointLight position={[-10, 5, -10]} intensity={1.5} color="#8b5cf6" />
      <pointLight position={[10, 5, 10]} intensity={1} color="#0ea5e9" />

      <Controls />
      <Environment preset="city" />

      {/* Dynamic Platform */}
      <DynamicPlatform radius={platformRadius} />

      {/* Goal Zone */}
      {goal && <GoalZone position={goal} />}

      {/* Giant Block */}
      {block && (
        <GiantBlock
          position={block.position}
          velocity={block.velocity}
          mass={block.mass}
        />
      )}

      {/* Agent Cubes */}
      {agents.map((agent) => (
        <AgentCube key={agent.id} agent={agent} isLeader={agent.id === leaderId} />
      ))}

      {/* Elimination Shockwaves */}
      {shockwaves.map((sw) => (
        <EliminationRing key={sw.id} position={sw.position} />
      ))}
    </>
  )
}

// ---------------------------------------------------------------------------
// Exported Component
// ---------------------------------------------------------------------------
export function PushBlockArena({ gameState }) {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas shadows camera={{ position: [14, 14, 14], fov: 38 }}>
        <Scene gameState={gameState} />
      </Canvas>
    </div>
  )
}
