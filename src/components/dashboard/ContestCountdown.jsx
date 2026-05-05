import { useEffect, useState } from 'react'

function format(total) {
  const s = Math.max(0, total)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${r.toString().padStart(2, '0')}`
}

function secondsUntil(iso) {
  const end = new Date(iso).getTime()
  if (Number.isNaN(end)) return 0
  return Math.max(0, Math.floor((end - Date.now()) / 1000))
}

export function ContestCountdown({
  initialSeconds = 0,
  deadlineIso,
  label = 'Locks in',
  className = '',
}) {
  const [left, setLeft] = useState(() => (deadlineIso ? secondsUntil(deadlineIso) : initialSeconds))

  useEffect(() => {
    if (deadlineIso) {
      setLeft(secondsUntil(deadlineIso))
      const t = window.setInterval(() => setLeft(secondsUntil(deadlineIso)), 1000)
      return () => window.clearInterval(t)
    }
    setLeft(initialSeconds)
    const t = window.setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000)
    return () => window.clearInterval(t)
  }, [deadlineIso, initialSeconds])

  const urgent = left > 0 && left <= 60

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-sm ${
        urgent ? 'border-red-500/40 bg-red-500/10 text-red-400' : 'border-white/8 bg-[#05060a]/60 text-[#e8ebf4]'
      } ${className}`.trim()}
      role="timer"
      aria-live="polite"
      aria-label={`${label} ${format(left)}`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#a7b0c8' }}>{label}</span>
      <span className="font-semibold text-white">{format(left)}</span>
    </div>
  )
}
