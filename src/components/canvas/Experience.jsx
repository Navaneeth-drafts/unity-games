/**
 * Experience.jsx — Main 3D scene composition.
 *
 * Responsibilities:
 *   • Owns the single useScrollRig instance (shared via prop drilling)
 *   • Manages dynamic lighting (scroll-driven intensity + color)
 *   • Manages dynamic fog and background color
 *   • Composes all sub-systems: camera, objects, postprocessing
 *
 * useScrollRig.tick() is called ONCE per frame inside CameraController,
 * so Experience never ticks the rig again — prevents double-lerp.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

import { useScrollRig } from '../../hooks/useScrollRig'
import CameraController from './CameraController'
import RingTunnel from './RingTunnel'
import SceneObjects from './SceneObjects'
import ParticleField from './ParticleField'

// ─── Dynamic Lights & Environment ───────────────────────────────────────────

const _bgColor = new THREE.Color()
const BG_PHASES = [
  new THREE.Color('#030308'), // phase 0 – genesis    (deepest black)
  new THREE.Color('#04021a'), // phase 1 – tunnel     (hint of violet)
  new THREE.Color('#020412'), // phase 2 – deep world (deep space blue)
  new THREE.Color('#050510'), // phase 3 – ascension  (website color)
]

function EnvironmentController({ rig }) {
  const ambRef    = useRef()
  const violetRef = useRef()
  const cyanRef   = useRef()
  const purpleRef = useRef()

  useFrame((state) => {
    const { range, curve } = rig
    const intro  = curve(0.00, 0.25)
    const tunnel = curve(0.25, 0.50)
    const deep   = curve(0.50, 0.75)
    const outro  = curve(0.75, 1.00)

    // ── Ambient light: dim at start, brightens briefly in deep, dims in outro
    if (ambRef.current) {
      const target = 0.04 + tunnel * 0.08 + deep * 0.12 - outro * 0.06
      ambRef.current.intensity = THREE.MathUtils.lerp(ambRef.current.intensity, Math.max(0, target), 0.05)
    }
    // ── Violet key light: strong from phase 0, peaks in tunnel
    if (violetRef.current) {
      const target = 1.5 + tunnel * 6 - deep * 2
      violetRef.current.intensity = THREE.MathUtils.lerp(violetRef.current.intensity, Math.max(0, target), 0.05)
    }
    // ── Cyan fill: emerges during tunnel, stays in deep
    if (cyanRef.current) {
      const target = tunnel * 4 + deep * 5 - outro * 3
      cyanRef.current.intensity = THREE.MathUtils.lerp(cyanRef.current.intensity, Math.max(0, target), 0.05)
    }
    // ── Distant purple: always present, brightens in outro
    if (purpleRef.current) {
      const target = 0.8 + outro * 2
      purpleRef.current.intensity = THREE.MathUtils.lerp(purpleRef.current.intensity, target, 0.04)
    }

    // ── FOG: thinner during tunnel (visibility), thicker in deep
    if (state.scene.fog) {
      state.scene.fog.near = THREE.MathUtils.lerp(state.scene.fog.near, 18 - tunnel * 8 + deep * 4,  0.03)
      state.scene.fog.far  = THREE.MathUtils.lerp(state.scene.fog.far,  80 - tunnel * 15 + deep * 10, 0.03)
    }

    // ── Background color: lerp through 4 distinct tones
    let target = BG_PHASES[0].clone()
    if (outro  > 0) target = BG_PHASES[2].clone().lerp(BG_PHASES[3], outro)
    else if (deep   > 0) target = BG_PHASES[1].clone().lerp(BG_PHASES[2], deep)
    else if (tunnel > 0) target = BG_PHASES[0].clone().lerp(BG_PHASES[1], tunnel)

    if (state.scene.background && state.scene.background.isColor) {
      state.scene.background.lerp(target, 0.04)
    }
  })

  return (
    <>
      <ambientLight  ref={ambRef}    intensity={0.04} />
      <pointLight    ref={violetRef} intensity={1.5}  color="#7c3aed" position={[0, 5, 8]}   />
      {/* Reduced from 4 coloured lights to 2 — background scene budget */}
      <pointLight    ref={cyanRef}   intensity={0}    color="#00d4ff" position={[-6, 0, -8]} />
      <pointLight    ref={purpleRef} intensity={0.8}  color="#a855f7" position={[0, 12, 25]} />
    </>
  )
}

// ─── Experience Root ─────────────────────────────────────────────────────────

export default function Experience() {
  const rig = useScrollRig()

  return (
    <>
      {/* Scene background (Color — lerped in EnvironmentController) */}
      <color attach="background" args={['#030308']} />

      {/* Atmospheric fog */}
      <fog attach="fog" args={['#030308', 18, 80]} />

      {/* Camera — also calls rig.tick() each frame (once per frame) */}
      <CameraController rig={rig} />

      {/* Lighting + dynamic environment */}
      <EnvironmentController rig={rig} />

      {/* 3D content */}
      <ParticleField />
      <RingTunnel   rig={rig} />
      <SceneObjects rig={rig} />

      {/* Postprocessing — tuned for low GPU overhead on the background canvas.
          ChromaticAberration removed (expensive full-screen pass).
          Bloom threshold raised so fewer pixels trigger it. */}
      <EffectComposer multisampling={0} frameBufferType={THREE.HalfFloatType}>
        <Bloom
          luminanceThreshold={0.22}
          luminanceSmoothing={0.9}
          intensity={1.1}
          blendFunction={BlendFunction.ADD}
        />
        <Vignette eskil={false} offset={0.3} darkness={0.75} />
      </EffectComposer>
    </>
  )
}
