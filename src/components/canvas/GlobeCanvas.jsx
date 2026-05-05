import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* Wireframe globe built from latitude/longitude lines */
function GlobeLines() {
  const groupRef = useRef()

  const lines = useMemo(() => {
    const result = []
    const R = 4

    // Latitude lines
    for (let lat = -80; lat <= 80; lat += 20) {
      const r = R * Math.cos((lat * Math.PI) / 180)
      const y = R * Math.sin((lat * Math.PI) / 180)
      const pts = []
      for (let lng = 0; lng <= 360; lng += 4) {
        const rad = (lng * Math.PI) / 180
        pts.push(new THREE.Vector3(r * Math.cos(rad), y, r * Math.sin(rad)))
      }
      result.push({ points: pts, color: lat === 0 ? '#00d4ff' : '#7c3aed', opacity: lat === 0 ? 0.6 : 0.18 })
    }

    // Longitude lines
    for (let lng = 0; lng < 360; lng += 30) {
      const rad = (lng * Math.PI) / 180
      const pts = []
      for (let lat = -90; lat <= 90; lat += 4) {
        const latRad = (lat * Math.PI) / 180
        pts.push(new THREE.Vector3(R * Math.cos(latRad) * Math.cos(rad), R * Math.sin(latRad), R * Math.cos(latRad) * Math.sin(rad)))
      }
      result.push({ points: pts, color: '#a855f7', opacity: 0.15 })
    }

    return result
  }, [])

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.09
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.08
    }
  })

  return (
    <group ref={groupRef}>
      {lines.map((line, i) => {
        const geo = new THREE.BufferGeometry().setFromPoints(line.points)
        return (
          <line key={i} geometry={geo}>
            <lineBasicMaterial color={line.color} transparent opacity={line.opacity} />
          </line>
        )
      })}
    </group>
  )
}

/* Scattered dots ON the globe surface */
function GlobeDots() {
  const ref = useRef()
  const { positions, colors } = useMemo(() => {
    const N = 400
    const pos = new Float32Array(N * 3)
    const col = new Float32Array(N * 3)
    const R = 4
    const palette = [new THREE.Color('#7c3aed'), new THREE.Color('#00d4ff'), new THREE.Color('#ff2d78')]
    for (let i = 0; i < N; i++) {
      const theta = Math.acos(2 * Math.random() - 1)
      const phi   = Math.random() * 2 * Math.PI
      pos[i * 3]     = R * Math.sin(theta) * Math.cos(phi)
      pos[i * 3 + 1] = R * Math.cos(theta)
      pos[i * 3 + 2] = R * Math.sin(theta) * Math.sin(phi)
      const c = palette[Math.floor(Math.random() * palette.length)]
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [])

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.09
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.08} vertexColors transparent opacity={0.9} sizeAttenuation />
    </points>
  )
}

export default function GlobeCanvas() {
  return (
    <group>
      <GlobeLines />
      <GlobeDots />
    </group>
  )
}
