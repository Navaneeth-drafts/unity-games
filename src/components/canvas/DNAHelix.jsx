import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const STRANDS = 2
const POINTS_PER_STRAND = 80
const HEIGHT = 10
const RADIUS = 1.2
const TWIST = 4   // full rotations

/* Generates points along a helix */
function helixPoints(strandIndex) {
  const pts = []
  for (let i = 0; i < POINTS_PER_STRAND; i++) {
    const t     = i / (POINTS_PER_STRAND - 1)
    const angle = t * TWIST * Math.PI * 2 + (strandIndex * Math.PI)
    const x = RADIUS * Math.cos(angle)
    const y = t * HEIGHT - HEIGHT / 2
    const z = RADIUS * Math.sin(angle)
    pts.push(new THREE.Vector3(x, y, z))
  }
  return pts
}

function HelixStrand({ strandIndex, color }) {
  const ref = useRef()
  const points = useMemo(() => helixPoints(strandIndex), [strandIndex])
  const geo    = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points])

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.25
    }
  })

  return (
    <group ref={ref}>
      <line geometry={geo}>
        <lineBasicMaterial color={color} transparent opacity={0.9} linewidth={2} />
      </line>
      {/* Glowing dots along the strand */}
      {points.filter((_, i) => i % 5 === 0).map((pt, i) => (
        <mesh key={i} position={[pt.x, pt.y, pt.z]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  )
}

/* Cross-rungs connecting the two strands */
function HelixRungs() {
  const ref = useRef()
  const rungs = useMemo(() => {
    const a = helixPoints(0)
    const b = helixPoints(1)
    const result = []
    for (let i = 0; i < POINTS_PER_STRAND; i += 6) {
      result.push([a[i], b[i]])
    }
    return result
  }, [])

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.25
  })

  return (
    <group ref={ref}>
      {rungs.map((pair, i) => {
        const geo = new THREE.BufferGeometry().setFromPoints(pair)
        return (
          <line key={i} geometry={geo}>
            <lineBasicMaterial color="#ff2d78" transparent opacity={0.45} />
          </line>
        )
      })}
    </group>
  )
}

export default function DNAHelix() {
  return (
    <group>
      <HelixStrand strandIndex={0} color="#00d4ff" />
      <HelixStrand strandIndex={1} color="#7c3aed" />
      <HelixRungs />
    </group>
  )
}
