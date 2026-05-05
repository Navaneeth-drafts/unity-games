import React from 'react'
import { motion } from 'framer-motion'

export default function GlobalBackground() {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        pointerEvents: 'none',
        overflow: 'hidden'
      }}
    >
      {/* Continuous gradient shift animation */}
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'radial-gradient(ellipse 80% 50% at 50% 50%, rgba(5, 5, 16, 1) 0%, #050510 100%)',
          opacity: 0.8
        }}
      />
    </div>
  )
}
