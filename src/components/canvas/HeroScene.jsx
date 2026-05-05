import { useRef, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

import ParticleField from './ParticleField'
import FloatingGeometry from './FloatingGeometry'
import ExtraGeometry from './ExtraGeometry'
import { useMouse } from '../../hooks/useMouse'
import { useScrollProgress } from '../../hooks/useScrollProgress'

/* ── Camera Rig ──────────────────────────────────────────────── */
function CameraRig({ mouse, scroll }) {
  const { camera } = useThree()

  useFrame(() => {
    // Mouse parallax
    const tx = mouse.current.x * 1.5
    const ty = mouse.current.y * 0.8

    camera.position.x += (tx - camera.position.x) * 0.04
    camera.position.y += (ty - camera.position.y) * 0.04

    // Scroll drives camera forward (deeper into scene)
    const targetZ = 6 - scroll.current.progress * 10
    camera.position.z += (targetZ - camera.position.z) * 0.05

    camera.lookAt(0, 0, camera.position.z - 5)
  })

  return null
}

/* ── Ambient Lights ──────────────────────────────────────────── */
function Lights() {
  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[-10, 10, -5]}  intensity={4}   color="#7c3aed" />
      <pointLight position={[10,  -5, -10]} intensity={3}   color="#00d4ff" />
      <pointLight position={[0,    0,  5]}  intensity={2}   color="#ff2d78" />
      <pointLight position={[0,   10,  0]}  intensity={1.5} color="#a855f7" />
      <pointLight position={[-8,  -8, -8]}  intensity={2}   color="#00d4ff" />
    </>
  )
}

/* ── Scene ───────────────────────────────────────────────────── */
function Scene({ mouse, scroll }) {
  return (
    <>
      <fog attach="fog" args={['#050510', 22, 60]} />
      <Lights />
      <CameraRig mouse={mouse} scroll={scroll} />
      <ParticleField />
      <FloatingGeometry />
      <ExtraGeometry />
    </>
  )
}

/* ── Hero Canvas ─────────────────────────────────────────────── */
export default function HeroScene() {
  const mouse  = useMouse()
  const scroll = useScrollProgress()

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 75, near: 0.1, far: 200 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
      >
        <Suspense fallback={null}>
          <Scene mouse={mouse} scroll={scroll} />
          <EffectComposer>
            <Bloom
              luminanceThreshold={0.2}
              luminanceSmoothing={0.8}
              intensity={1.4}
              blendFunction={BlendFunction.ADD}
            />
            <ChromaticAberration
              offset={[0.0005, 0.0005]}
              blendFunction={BlendFunction.NORMAL}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  )
}
