/**
 * DashboardBackground.jsx
 * ─────────────────────────────────────────────────────
 * Cinematic animated background for the dashboard shell.
 * Mirrors the landing page's GlobalBackground but tuned
 * for a dashboard context — subtler, fixed, never blocks UI.
 */
import { motion } from 'framer-motion'

export default function DashboardBackground() {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: '#05050a'
      }}
    >
      {/* Animated gradient nebula */}
      <motion.div
        animate={{
          background: [
            'radial-gradient(circle at 20% 30%, rgba(0, 242, 255, 0.05) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(112, 0, 255, 0.05) 0%, transparent 50%)',
            'radial-gradient(circle at 80% 20%, rgba(0, 242, 255, 0.05) 0%, transparent 50%), radial-gradient(circle at 20% 80%, rgba(255, 0, 122, 0.05) 0%, transparent 50%)',
            'radial-gradient(circle at 50% 50%, rgba(0, 242, 255, 0.05) 0%, transparent 60%), radial-gradient(circle at 20% 30%, rgba(112, 0, 255, 0.05) 0%, transparent 50%)',
          ],
        }}
        transition={{
          duration: 15,
          ease: 'linear',
          repeat: Infinity,
        }}
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          inset: 0,
        }}
      />

      {/* Tactical Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(0, 242, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 242, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '100px 100px',
          maskImage: 'radial-gradient(circle at center, black 30%, transparent 90%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 30%, transparent 90%)',
        }}
      />

      {/* Floating Particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ 
            x: Math.random() * 100 + '%', 
            y: Math.random() * 100 + '%',
            opacity: Math.random() * 0.3
          }}
          animate={{
            y: [null, (Math.random() * 100 - 50) + 'px'],
            opacity: [0.1, 0.3, 0.1]
          }}
          transition={{
            duration: 5 + Math.random() * 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{
            position: 'absolute',
            width: '2px',
            height: '2px',
            background: i % 2 === 0 ? 'var(--neon-cyan)' : 'var(--neon-violet)',
            boxShadow: `0 0 10px ${i % 2 === 0 ? 'var(--neon-cyan)' : 'var(--neon-violet)'}`,
            borderRadius: '50%',
          }}
        />
      ))}

      {/* Scan lines overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)',
          opacity: 0.1,
        }}
      />

      {/* Corner vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at center, transparent 0%, rgba(5,5,10,0.8) 100%)',
        }}
      />
    </div>
  )
}
