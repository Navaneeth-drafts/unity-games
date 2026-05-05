import { motion } from 'framer-motion'

const tones = {
  primary: 'linear-gradient(to right, #2d7bff, #22d3ee)',
  secondary: 'linear-gradient(to right, #8b5cf6, #d946ef)',
  accent: 'linear-gradient(to right, #e8b84a, #fde68a)',
  success: 'linear-gradient(to right, #22c55e, #6ee7b7)',
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'primary',
  className = '',
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className={className}>
      {label ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12, color: '#a7b0c8' }}>
          <span>{label}</span>
          <span style={{ fontFamily: 'monospace', color: 'rgba(232,235,244,0.9)' }}>{Math.round(pct)}%</span>
        </div>
      ) : null}
      <div
        style={{
          height: 8,
          width: '100%',
          overflow: 'hidden',
          borderRadius: 9999,
          background: '#12151f',
          boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
          position: 'relative'
        }}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{
            height: '100%',
            borderRadius: 9999,
            background: tones[tone] || tones.primary,
            position: 'relative'
          }}
        >
          {/* Bar End Glow */}
          <div style={{ position: 'absolute', right: 0, top: 0, height: '100%', width: 16, background: 'rgba(255,255,255,0.2)', filter: 'blur(4px)', borderRadius: 9999 }} />
        </motion.div>
      </div>
    </div>
  )
}
