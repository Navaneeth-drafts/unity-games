import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/* ── Countdown hook ───────────────────────────────────────────── */
function useCountdown(initialSeconds) {
  const [seconds, setSeconds] = useState(initialSeconds)
  useEffect(() => {
    if (seconds <= 0) return
    const id = setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [seconds])
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

/* ── Status badge ─────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const cfg = {
    OPEN:    { color: '#10b981', label: '● OPEN',    pulse: true  },
    RUNNING: { color: '#f59e0b', label: '▶ RUNNING', pulse: true  },
    SETTLED: { color: '#7c3aed', label: '✓ SETTLED', pulse: false },
  }[status]

  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] tracking-widest border"
      style={{
        color: cfg.color,
        borderColor: `${cfg.color}40`,
        background: `${cfg.color}12`
      }}
    >
      {cfg.pulse && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: cfg.color }} />}
      {cfg.label}
    </span>
  )
}

/* ── Participant bar ──────────────────────────────────────────── */
function ParticipantBar({ current, max, color }) {
  return (
    <div>
      <div className="flex justify-between font-mono text-[10px] text-slate-500 mb-1">
        <span>Participants</span>
        <span style={{ color }}>{current}/{max}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${(current / max) * 100}%`, background: color, boxShadow: `0 0 8px ${color}60` }}
        />
      </div>
    </div>
  )
}

/* ── Competition card ─────────────────────────────────────────── */
function CompCard({ comp }) {
  const countdown = useCountdown(comp.countdown)
  const [joined, setJoined] = useState(false)

  return (
    <div
      className="group relative glass rounded-2xl p-6 overflow-hidden flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1 cursor-default"
      style={{ border: '1px solid rgba(255,255,255,0.05)' }}
    >
      {/* Hover border glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
        style={{ border: `1px solid ${comp.color}30`, boxShadow: `0 0 25px ${comp.color}10, inset 0 0 20px ${comp.color}06` }}
      />

      {/* Left accent strip */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl transition-all duration-300 group-hover:w-[5px]"
        style={{ background: comp.color, boxShadow: `0 0 10px ${comp.color}` }}
      />

      {/* Top row: game + status */}
      <div className="flex items-start justify-between pl-2">
        <div>
          <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-1">{comp.game}</p>
          <h3 className="font-syne font-bold text-xl text-white">{comp.name}</h3>
        </div>
        <StatusBadge status={comp.status} />
      </div>

      {/* Prize pool */}
      <div
        className="pl-2 py-3 px-4 rounded-xl border relative overflow-hidden"
        style={{ background: `${comp.color}08`, borderColor: `${comp.color}20` }}
      >
        <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-1">Prize Pool</p>
        <p className="font-syne font-extrabold text-3xl" style={{ color: comp.color }}>
          {comp.prize}
        </p>
        <p className="font-grotesk text-xs text-slate-500 mt-0.5">{comp.prizeNote}</p>
      </div>

      {/* Countdown (only for OPEN / RUNNING) */}
      {comp.status !== 'SETTLED' && (
        <div className="pl-2 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-1">
              {comp.status === 'OPEN' ? 'Starts in' : 'Time remaining'}
            </p>
            <p
              className="font-syne font-bold text-2xl tabular-nums"
              style={{ color: comp.status === 'OPEN' ? '#10b981' : '#f59e0b' }}
            >
              {countdown}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-1">Entry Fee</p>
            <p className="font-syne font-bold text-xl text-white">{comp.fee}</p>
          </div>
        </div>
      )}

      {/* Settled result */}
      {comp.status === 'SETTLED' && (
        <div className="pl-2 grid grid-cols-2 gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-1">Winner</p>
            <p className="font-syne font-bold text-white text-sm">{comp.winner}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-1">Distributed</p>
            <p className="font-syne font-bold text-sm" style={{ color: comp.color }}>{comp.prize}</p>
          </div>
        </div>
      )}

      {/* Participants */}
      <div className="pl-2">
        <ParticipantBar current={comp.participants} max={comp.maxParticipants} color={comp.color} />
      </div>

      {/* CTA */}
      {comp.status === 'OPEN' && (
        <button
          onClick={() => setJoined(j => !j)}
          className="relative w-full py-3 rounded-xl font-syne font-bold text-sm transition-all duration-300 overflow-hidden group/btn"
          style={{
            background: joined ? `${comp.color}20` : comp.color,
            border: `1px solid ${comp.color}`,
            color: joined ? comp.color : '#000',
            boxShadow: joined ? 'none' : `0 0 20px ${comp.color}40`
          }}
        >
          {joined ? '✓ Joined — Waiting for match' : 'Join Match →'}
        </button>
      )}

      {comp.status === 'RUNNING' && (
        <div
          className="w-full py-3 rounded-xl font-syne font-bold text-sm text-center"
          style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b' }}
        >
          ▶ Match in Progress
        </div>
      )}

      {comp.status === 'SETTLED' && (
        <div
          className="w-full py-3 rounded-xl font-syne font-bold text-sm text-center"
          style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.3)', color: '#a78bfa' }}
        >
          ✓ Rewards Distributed
        </div>
      )}
    </div>
  )
}

/* ── Competitions data ────────────────────────────────────────── */
const COMPETITIONS = [
  {
    status: 'OPEN',
    game: '3DBall Arena',
    name: 'Grand Prix #142',
    prize: '₹12,000',
    prizeNote: 'Top 3 agents share the pool',
    fee: '₹499',
    countdown: 247,
    participants: 14,
    maxParticipants: 20,
    color: '#10b981'
  },
  {
    status: 'RUNNING',
    game: 'PushBlock Challenge',
    name: 'Sprint League #87',
    prize: '₹8,500',
    prizeNote: 'Winner takes 70%',
    fee: '₹299',
    countdown: 183,
    participants: 16,
    maxParticipants: 16,
    color: '#f59e0b'
  },
  {
    status: 'SETTLED',
    game: 'Crawler Classic',
    name: 'Weekly Open #31',
    prize: '₹6,200',
    prizeNote: 'Distributed automatically',
    fee: '₹199',
    countdown: 0,
    participants: 12,
    maxParticipants: 12,
    winner: 'CrawlerX Pro v2',
    color: '#7c3aed'
  }
]

/* ── Main Section ─────────────────────────────────────────────── */
export default function LiveCompetitionsSection() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const cardsRef   = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 82%' } }
      )
      if (cardsRef.current) {
        gsap.fromTo(cardsRef.current.children,
          { opacity: 0, y: 50, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, stagger: 0.18, duration: 0.9, ease: 'back.out(1.2)',
            scrollTrigger: { trigger: cardsRef.current, start: 'top 78%' } }
        )
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="competitions" ref={sectionRef} className="relative py-28 px-4 md:px-8 lg:px-16">
      <div className="max-w-6xl mx-auto relative z-10">

        {/* Header */}
        <div ref={headerRef} className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#10b981]/30 bg-[#10b981]/5 mb-5">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#10b981]">Live Competitions</span>
          </div>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            Join. Compete. <span className="text-gradient">Win.</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            Competitions run every few minutes across all game modes — enter anytime
          </p>
        </div>

        {/* Lifecycle legend */}
        <div className="flex flex-wrap justify-center gap-6 mb-12">
          {[
            { color: '#10b981', label: 'Open → Join the match' },
            { color: '#f59e0b', label: 'Running → Agents competing' },
            { color: '#7c3aed', label: 'Settled → Rewards distributed' },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color, boxShadow: `0 0 8px ${l.color}` }} />
              <span className="font-grotesk text-sm text-slate-400">{l.label}</span>
            </div>
          ))}
        </div>

        {/* 3 Cards */}
        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COMPETITIONS.map(comp => (
            <CompCard key={comp.name} comp={comp} />
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center font-mono text-[11px] text-slate-600 mt-10 tracking-wide">
          New rounds open automatically · Payouts processed within 60 seconds of match end
        </p>

      </div>
    </section>
  )
}
