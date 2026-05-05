/**
 * CinematicCanvas.jsx — Fixed full-screen WebGL canvas layer.
 *
 * z-index: 0 → sits behind ALL HTML content (sections, navbar, cursor)
 * pointer-events: none → never intercepts scroll, click, or hover events
 *
 * The canvas is always visible as the page background.
 * As the user scrolls through HTML sections, the 3D scene evolves
 * behind them — sections with transparent/glass backgrounds let the
 * cinematic 3D show through, creating a "window into another world" feel.
 */
import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import Experience from './Experience'

export default function CinematicCanvas() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',   // NEVER block UI interactions
      }}
    >
      <Canvas
        dpr={1}                        /* background layer — no retina needed */
        camera={{
          position: [0, 0, 12],
          fov: 65,
          near: 0.1,
          far: 200,                    /* reduced draw distance */
        }}
        gl={{
          antialias: false,            /* background layer — no AA needed */
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
          powerPreference: 'high-performance', /* prioritized background rendering */
          stencil: false,
          depth: true,
        }}
      >
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
    </div>
  )
}
