import { useRef, useEffect, useState, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'

gsap.registerPlugin(ScrollTrigger)

/* ── Arena floor grid ─────────────────────────────────────────── */
function ArenaFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <planeGeometry args={[12, 12, 14, 14]} />
      <meshBasicMaterial
        color="#050510"
        wireframe
        opacity={0.12}
        transparent
      />
    </mesh>
  )
}

/* ── Single agent ─────────────────────────────────────────────── */
function Agent({ color, startPos, phase, speed = 1 }) {
  const meshRef  = useRef()
  const trailRef = useRef([])
  const t        = useRef(Math.random() * Math.PI * 2)

  useFrame((_, delta) => {
    t.current += delta * speed
    const radius = 2.5 + Math.sin(t.current * 0.3 + phase) * 1.0
    const x = Math.cos(t.current * 0.7 + phase) * radius
    const z = Math.sin(t.current * 0.5 + phase) * radius * 0.6
    const y = Math.abs(Math.sin(t.current * 1.2)) * 0.3

    if (meshRef.current) {
      meshRef.current.position.set(x, y, z)
      meshRef.current.rotation.y += delta * 2
    }
  })

  return (
    <group>
      <mesh ref={meshRef}>
        <octahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.7}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    </group>
  )
}

/* ── Central orb / "ball" ─────────────────────────────────────── */
function CentralOrb() {
  const ref = useRef()
  useFrame((state) => {
    if (!ref.current) return
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.2
    ref.current.rotation.y += 0.005
    ref.current.rotation.x += 0.003
  })
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.35, 16, 16]} />
      <meshStandardMaterial
        color="#ffffff"
        emissive="#aaffee"
        emissiveIntensity={0.4}
        roughness={0.1}
        metalness={0.9}
      />
    </mesh>
  )
}

/* ── Ring decoration ──────────────────────────────────────────── */
function ArenaRing() {
  const ref = useRef()
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * 0.3
  })
  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
      <torusGeometry args={[3.5, 0.02, 8, 80]} />
      <meshStandardMaterial color="#00d4ff" emissive="#00d4ff" emissiveIntensity={1} />
    </mesh>
  )
}

/* ── Scene contents ───────────────────────────────────────────── */
const AGENTS_CFG = [
  { color: '#00d4ff', phase: 0,              speed: 0.9 },
  { color: '#00d4ff', phase: Math.PI / 2,    speed: 1.1 },
  { color: '#ff2d78', phase: Math.PI,        speed: 1.0 },
  { color: '#ff2d78', phase: Math.PI * 1.5,  speed: 0.85 },
]

function SceneContents() {
  return (
    <>
      <fog attach="fog" args={['#050510', 8, 20]} />
      <ambientLight intensity={0.2} />
      {/* Reduced from 3 point lights to 2 — significant draw call saving */}
      <pointLight position={[0, 6, 0]}  intensity={8}  color="#00d4ff" />
      <pointLight position={[-4, 2, 3]} intensity={5}  color="#7c3aed" />
      <ArenaFloor />
      <ArenaRing />
      <CentralOrb />
      {AGENTS_CFG.map((a, i) => (
        <Agent key={i} color={a.color} phase={a.phase} speed={a.speed} />
      ))}
    </>
  )
}

/* ── Live score ticker ────────────────────────────────────────── */
const TEAM_A = { name: 'AlphaRoller', color: '#00d4ff', initial: 74 }
const TEAM_B = { name: 'NovaMind',    color: '#ff2d78', initial: 61 }

function LiveScoreboard() {
  const [scoreA, setScoreA] = useState(TEAM_A.initial)
  const [scoreB, setScoreB] = useState(TEAM_B.initial)
  const [tick,   setTick]   = useState(0)
  const [time,   setTime]   = useState(182) // seconds remaining
  const [pulse,  setPulse]  = useState(null) // 'A' | 'B'

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(t => Math.max(0, t - 1))
      setTick(n => n + 1)

      // Random score event every ~4s
      if (Math.random() < 0.25) {
        if (Math.random() < 0.55) {
          setScoreA(s => s + 1)
          setPulse('A')
          setTimeout(() => setPulse(null), 600)
        } else {
          setScoreB(s => s + 1)
          setPulse('B')
          setTimeout(() => setPulse(null), 600)
        }
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const mm = String(Math.floor(time / 60)).padStart(2, '0')
  const ss = String(time % 60).padStart(2, '0')

  return (
    <div className="glass rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/8 bg-black/30">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#ff2d78] animate-pulse" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">Live Match</span>
        </div>
        <span className="font-mono text-[11px] text-[#00d4ff]">3DBall • Round 3</span>
        <span className="font-mono text-sm font-bold text-white">{mm}:{ss}</span>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-3 items-center px-6 py-5">
        {/* Team A */}
        <div className="text-left">
          <p className="font-mono text-[10px] tracking-widest uppercase mb-1" style={{ color: TEAM_A.color }}>Team A</p>
          <p className="font-syne font-extrabold text-lg text-white">{TEAM_A.name}</p>
        </div>

        {/* VS Separator */}
        <div className="text-center">
          <span className="font-mono text-slate-500 text-xs tracking-widest">VS</span>
        </div>

        {/* Team B */}
        <div className="text-right">
          <p className="font-mono text-[10px] tracking-widest uppercase mb-1" style={{ color: TEAM_B.color }}>Team B</p>
          <p className="font-syne font-extrabold text-lg text-white">{TEAM_B.name}</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-6 pb-4">
        <div className="h-1 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${(scoreA / (scoreA + scoreB)) * 100}%`,
              background: `linear-gradient(90deg, ${TEAM_A.color}, ${TEAM_B.color})`
            }}
          />
        </div>
      </div>
    </div>
  )
}

/* ── Replay controls ──────────────────────────────────────────── */
function ReplayControls() {
  const [playing,  setPlaying]  = useState(false)
  const [progress, setProgress] = useState(62)
  const [speed,    setSpeed]    = useState(1)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setProgress(p => Math.min(100, p + 0.4 * speed)), 100)
    return () => clearInterval(id)
  }, [playing, speed])

  return (
    <div className="glass rounded-2xl border border-white/10 p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">Replay Controls</span>
        <span className="font-mono text-[10px] text-[#7c3aed]">Match #4821</span>
      </div>

      {/* Timeline scrubber */}
      <div className="relative h-2 rounded-full bg-white/8 mb-5 cursor-pointer group">
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-100"
          style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #7c3aed, #00d4ff)' }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-[#00d4ff] bg-[#050510] shadow-lg transition-all duration-100"
          style={{ left: `calc(${progress}% - 7px)`, boxShadow: '0 0 10px #00d4ff60' }}
        />
        {/* Tick markers */}
        {[0, 25, 50, 75, 100].map(p => (
          <div key={p} className="absolute top-3 w-px h-1.5 bg-white/20" style={{ left: `${p}%` }} />
        ))}
      </div>

      {/* Time labels */}
      <div className="flex justify-between font-mono text-[10px] text-slate-600 mb-4">
        <span>0:00</span><span>1:00</span><span>2:00</span><span>3:00</span><span>4:00</span>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Skip back */}
          <button
            onClick={() => setProgress(p => Math.max(0, p - 10))}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M11 19l-7-7 7-7"/><path d="M18 19l-7-7 7-7"/></svg>
          </button>

          {/* Play / Pause */}
          <button
            onClick={() => setPlaying(p => !p)}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
            style={{ background: playing ? '#7c3aed' : 'rgba(124,58,237,0.2)', border: '1px solid #7c3aed60', boxShadow: playing ? '0 0 15px #7c3aed60' : 'none' }}
          >
            {playing
              ? <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              : <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white" style={{ marginLeft: 2 }}><polygon points="5 3 19 12 5 21 5 3"/></svg>
            }
          </button>

          {/* Skip forward */}
          <button
            onClick={() => setProgress(p => Math.min(100, p + 10))}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M13 19l7-7-7-7"/><path d="M6 19l7-7-7-7"/></svg>
          </button>
        </div>

        {/* Speed selector */}
        <div className="flex items-center gap-1">
          {[0.5, 1, 2, 4].map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className="px-2.5 py-1 rounded-lg font-mono text-[10px] transition-all duration-150"
              style={{
                background: speed === s ? 'rgba(0,212,255,0.15)' : 'transparent',
                color: speed === s ? '#00d4ff' : 'rgba(148,163,184,0.6)',
                border: speed === s ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent'
              }}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ── Agent stats pills ────────────────────────────────────────── */
function AgentStatRow({ name, color }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0 group hover:bg-white/3 px-1 rounded transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
        <span className="font-syne font-bold text-white text-sm">{name}</span>
      </div>
    </div>
  )
}

/* ── Main Section ─────────────────────────────────────────────── */
export default function LiveGameSection() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(headerRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      )
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 70%',
        onEnter: () => setInView(true),
        onLeaveBack: () => setInView(false)
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="live-game" ref={sectionRef} className="relative py-28 px-4 md:px-8 lg:px-16">
      <div className="max-w-7xl mx-auto relative z-10">

        {/* Header */}
        <div ref={headerRef} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#ff2d78]/30 bg-[#ff2d78]/5 mb-5">
            <span className="w-2 h-2 rounded-full bg-[#ff2d78] animate-pulse" />
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#ff2d78]">Live Arena</span>
          </div>
          <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white mb-4">
            AI vs AI — <span className="text-gradient">Real-Time</span>
          </h2>
          <p className="font-grotesk text-slate-400 text-lg max-w-2xl mx-auto">
            Watch intelligent agents battle it out, score live, and replay every decision
          </p>
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">

          {/* LEFT — 3D Arena */}
          <div className="flex flex-col gap-6">
            {/* 3D Canvas */}
            <div
              className="relative rounded-2xl overflow-hidden glass border border-white/8"
              style={{ height: '420px' }}
            >
              {/* Live badge */}
              <div className="absolute top-4 left-4 z-20 flex items-center gap-2 glass px-3 py-1.5 rounded-full border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff2d78] animate-pulse" />
                <span className="font-mono text-[10px] tracking-widest uppercase text-white/70">Live</span>
              </div>


              <Canvas
                dpr={1}
                camera={{ position: [0, 5, 9], fov: 52 }}
                gl={{
                  antialias: false,
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.1,
                  stencil: false,
                }}
                frameloop={inView ? 'always' : 'never'}
              >
                <Suspense fallback={null}>
                  <SceneContents />
                </Suspense>
              </Canvas>

            </div>

            {/* Replay Controls */}
            <ReplayControls />
          </div>

          {/* RIGHT — Scoreboard + Stats */}
          <div className="flex flex-col gap-6">
            {/* Live Scoreboard */}
            <LiveScoreboard />

            {/* Agent stats */}
            <div className="glass rounded-2xl border border-white/8 p-5">
              <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-4">Agent Stats</p>
              <AgentStatRow name="AlphaRoller v3" color="#00d4ff" />
              <AgentStatRow name="AlphaRoller v2" color="#00a8cc" />
              <AgentStatRow name="NovaMind Pro"   color="#ff2d78" />
              <AgentStatRow name="NovaMind Lite"  color="#cc2462" />
            </div>

            {/* Action feed */}
            <div className="glass rounded-2xl border border-white/8 p-5 flex-1">
              <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 mb-4">Action Feed</p>
              <ActionFeed />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── Scrolling action feed ────────────────────────────────────── */
const FEED_EVENTS = [
  { color: '#00d4ff', agent: 'AlphaRoller',  action: 'scored +1',         time: '0s ago' },
  { color: '#ff2d78', agent: 'NovaMind',     action: 'blocked intercept',  time: '2s ago' },
  { color: '#00d4ff', agent: 'AlphaRoller',  action: 'ONNX inference ×1',  time: '3s ago' },
  { color: '#ff2d78', agent: 'NovaMind',     action: 'scored +1',          time: '7s ago' },
  { color: '#00d4ff', agent: 'AlphaRoller',  action: 'repositioned',       time: '9s ago' },
  { color: '#ff2d78', agent: 'NovaMind',     action: 'high velocity kick', time: '12s ago' },
]

function ActionFeed() {
  const [events, setEvents] = useState(FEED_EVENTS)

  useEffect(() => {
    const templates = [
      { color: '#00d4ff', agent: 'AlphaRoller' },
      { color: '#ff2d78', agent: 'NovaMind' },
    ]
    const actions = ['scored +1', 'blocked intercept', 'ONNX inference', 'repositioned', 'high velocity kick', 'penalty avoided']

    const id = setInterval(() => {
      const t = templates[Math.floor(Math.random() * templates.length)]
      const a = actions[Math.floor(Math.random() * actions.length)]
      setEvents(ev => [{ ...t, action: a, time: 'just now' }, ...ev.slice(0, 5)])
    }, 2200)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="space-y-2.5 overflow-hidden" style={{ maxHeight: 160 }}>
      {events.map((ev, i) => (
        <div
          key={i}
          className="flex items-center justify-between text-[11px] font-mono py-1.5 px-2 rounded-lg transition-all duration-300"
          style={{
            opacity: 1 - i * 0.15,
            background: i === 0 ? `${ev.color}08` : 'transparent',
            borderLeft: i === 0 ? `2px solid ${ev.color}` : '2px solid transparent'
          }}
        >
          <div className="flex items-center gap-2">
            <span style={{ color: ev.color }}>{ev.agent}</span>
            <span className="text-slate-500">{ev.action}</span>
          </div>
          <span className="text-slate-600 text-[10px]">{ev.time}</span>
        </div>
      ))}
    </div>
  )
}
