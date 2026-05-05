/**
 * ProjectsCanvasSection.jsx — 300vh sticky section with push-through 3D experience
 *
 * LAYOUT:
 *  ┌────────────────────────────────────────┐  ← 300vh outer wrapper
 *  │  ┌──────────────────────────────────┐  │  ← position: sticky; top: 0; height: 100vh
 *  │  │  [3D Canvas — full cover]        │  │
 *  │  │  [HTML overlay — project info]   │  │
 *  │  │  [Progress dots]                 │  │
 *  │  └──────────────────────────────────┘  │
 *  └────────────────────────────────────────┘
 *
 * SCROLL TRACKING:
 *  Uses getBoundingClientRect() to compute local section progress (0→1)
 *  completely independent of the global CinematicCanvas.
 *  The scroll ref is passed into the R3F canvas and read inside useFrame.
 *
 * TRANSITIONS:
 *  Rolplay    → active when progress 0.00–0.38
 *  Exploration → active when progress 0.38–0.70
 *  Simulation  → active when progress 0.70–1.00
 */
import { useRef, useEffect, useState, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import ProjectsExperience from '../canvas/ProjectsExperience'

const AGENTS = [
  {
    id      : 'agent-nova',
    category: 'S-Tier Class',
    title   : 'Nova.Alpha',
    desc    : 'A highly aggressive RL agent specialized in complex navigation and combat. Dominated the StringArena season 2 finals.',
    tags    : ['Aggressive', 'Melee', 'Adaptive'],
    accent  : '#7c3aed',
    dot     : '#a855f7',
    number  : '01',
    winRate : '89.4%',
    price   : '$450.00'
  },
  {
    id      : 'agent-parallax',
    category: 'A-Tier Class',
    title   : 'Parallax.OS',
    desc    : 'A hyper-defensive, observation-based AI that predicts opponent movements before they happen. Highest survival rate on the platform.',
    tags    : ['Defensive', 'Predictive', 'Sniper'],
    accent  : '#00d4ff',
    dot     : '#22d3ee',
    number  : '02',
    winRate : '76.2%',
    price   : '$280.00'
  },
  {
    id      : 'agent-void',
    category: 'S-Tier Class',
    title   : 'Void.Protocol',
    desc    : 'An experimental swarm-logic agent capable of controlling multiple sub-units simultaneously. Highly unpredictable.',
    tags    : ['Swarm', 'Unpredictable', 'Multi-Agent'],
    accent  : '#ff2d78',
    dot     : '#ff2d78',
    number  : '03',
    winRate : '92.1%',
    price   : '$890.00'
  },
]

export default function ProjectsCanvasSection() {
  const sectionRef = useRef(null)
  const scrollRef  = useRef({ raw: 0, lerped: 0 })
  const [activeIdx, setActiveIdx] = useState(0)

  // ── Local scroll tracking ───────────────────────────────────────────────────
  useEffect(() => {
    function update() {
      const el = sectionRef.current
      if (!el) return

      // How far the section's top edge is above the viewport top (in px)
      const { top } = el.getBoundingClientRect()
      // Total scrollable distance within section  (height - 1 viewport)
      const scrollable = el.offsetHeight - window.innerHeight
      // progress: 0 when section top is at viewport top, 1 when bottom reaches
      const raw = Math.max(0, Math.min(1, -top / scrollable))
      scrollRef.current.raw = raw

      // Update active project for HTML overlay transition
      if      (raw < 0.38) setActiveIdx(0)
      else if (raw < 0.70) setActiveIdx(1)
      else                 setActiveIdx(2)
    }

    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <section
      ref={sectionRef}
      id="projects-canvas"
      style={{
        height  : '300vh',
        position: 'relative',
      }}
    >
      {/* ── Sticky viewport ─────────────────────────────────────────────────── */}
      <div
        style={{
          position: 'sticky',
          top     : 0,
          height  : '100vh',
          overflow: 'hidden',
        }}
      >
        {/* ── R3F Canvas (full cover, behind all HTML) ─────────────────────── */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 8], fov: 76, near: 0.1, far: 200 }}
            gl={{
              antialias        : true,
              toneMapping      : THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.3,
              powerPreference  : 'high-performance',
              alpha            : false,
            }}
          >
            <Suspense fallback={null}>
              <ProjectsExperience scroll={scrollRef} />
            </Suspense>
          </Canvas>
        </div>

        {/* ── Section eyebrow (always visible, top-left) ───────────────────── */}
        <div
          style={{
            position   : 'absolute',
            top        : '9%',
            left       : '5%',
            zIndex     : 3,
            pointerEvents: 'none',
          }}
        >
          <p style={styles.eyebrow}>Premium Assets</p>
          <h2 style={styles.heading}>
            Agent<br />
            <span style={styles.gradientText}>Marketplace</span>
          </h2>
        </div>

        {/* ── Project info panels — one per project ────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            inset   : 0,
            zIndex  : 3,
            pointerEvents: 'none',
          }}
        >
          {AGENTS.map((proj, i) => (
            <ProjectInfoPanel
              key={proj.id}
              project={proj}
              visible={activeIdx === i}
            />
          ))}
        </div>

        <div style={styles.progressTrack}>
          {AGENTS.map((proj, i) => (
            <ProgressDot
              key={proj.id}
              active={activeIdx === i}
              accent={proj.accent}
              label={proj.number}
            />
          ))}
        </div>

        {/* ── Scroll hint — fades out after first scroll ───────────────────── */}
        <ScrollHint visible={activeIdx === 0} />
      </div>
    </section>
  )
}

// ─── Project Info Panel ───────────────────────────────────────────────────────

function ProjectInfoPanel({ project, visible }) {
  return (
    <div
      style={{
        position  : 'absolute',
        bottom    : '9%',
        left      : '5%',
        maxWidth  : '490px',
        opacity   : visible ? 1 : 0,
        transform : visible ? 'translateY(0px)' : 'translateY(28px)',
        transition: 'opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1), transform 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: 'none',
      }}
    >
      {/* Category badge */}
      <div style={{ ...styles.badge, borderColor: `${project.accent}40`, background: `${project.accent}14` }}>
        <div style={{ ...styles.badgeDot, background: project.accent, boxShadow: `0 0 10px ${project.accent}` }} />
        <span style={{ ...styles.badgeLabel, color: project.accent }}>
          {project.category}
        </span>
      </div>

      {/* Big index number */}
      <div style={{ ...styles.projectNumber, color: `${project.accent}18` }}>
        {project.number}
      </div>

      {/* Title */}
      <h3 style={{ ...styles.projectTitle, textShadow: `0 0 50px ${project.accent}35` }}>
        {project.title}
      </h3>

      {/* Description */}
      <p style={styles.projectDesc}>{project.desc}</p>

      {/* Tech tags */}
      <div style={styles.tagsRow}>
        {project.tags.map(tag => (
          <span key={tag} style={{ ...styles.tag, borderColor: `${project.accent}35`, color: project.dot }}>
            {tag}
          </span>
        ))}
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <span style={{ display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', marginBottom: '4px' }}>Win Rate</span>
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: project.accent }}>{project.winRate}</span>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px 16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <span style={{ display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#94a3b8', marginBottom: '4px' }}>Price</span>
          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff' }}>{project.price}</span>
        </div>
      </div>

      {/* CTA */}
      <button
        style={{
          ...styles.cta,
          background: `${project.accent}20`,
          border    : `1px solid ${project.accent}50`,
          color     : project.accent,
          marginTop : '24px',
          pointerEvents: 'all',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = `${project.accent}35`
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = `${project.accent}20`
        }}
      >
        Purchase Agent →
      </button>
    </div>
  )
}

// ─── Progress Dot ─────────────────────────────────────────────────────────────

function ProgressDot({ active, accent, label }) {
  return (
    <div
      style={{
        display      : 'flex',
        alignItems   : 'center',
        gap          : '10px',
        flexDirection: 'row-reverse',
        transition   : 'all 0.4s ease',
      }}
    >
      <span
        style={{
          fontFamily  : 'Space Grotesk, sans-serif',
          fontSize    : '0.65rem',
          fontWeight  : 600,
          color       : active ? '#fff' : 'rgba(255,255,255,0.25)',
          letterSpacing: '0.08em',
          transition  : 'all 0.4s ease',
          opacity     : active ? 1 : 0.5,
        }}
      >
        {label}
      </span>
      <div
        style={{
          width     : active ? '12px' : '6px',
          height    : active ? '12px' : '6px',
          borderRadius: '50%',
          background  : active ? accent : 'rgba(255,255,255,0.2)',
          boxShadow   : active ? `0 0 14px ${accent}, 0 0 28px ${accent}55` : 'none',
          transition  : 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
    </div>
  )
}

// ─── Scroll Hint ──────────────────────────────────────────────────────────────

function ScrollHint({ visible }) {
  return (
    <div
      style={{
        position   : 'absolute',
        bottom     : '5%',
        right      : '5%',
        zIndex     : 3,
        display    : 'flex',
        alignItems : 'center',
        gap        : '10px',
        opacity    : visible ? 0.55 : 0,
        transition : 'opacity 0.8s ease',
        pointerEvents: 'none',
      }}
    >
      <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#fff' }}>
        Scroll
      </span>
      {/* Animated scroll line */}
      <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.3)', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          top: 0, left: 0,
          width: '100%',
          height: '50%',
          background: '#00d4ff',
          animation: 'scrollLine 1.6s ease-in-out infinite',
        }} />
      </div>

      <style>{`
        @keyframes scrollLine {
          0%   { top: -50%; }
          100% { top: 150%; }
        }
      `}</style>
    </div>
  )
}

// ─── Style tokens ─────────────────────────────────────────────────────────────

const styles = {
  eyebrow: {
    fontFamily    : 'Space Grotesk, sans-serif',
    fontSize      : '0.72rem',
    fontWeight    : 600,
    letterSpacing : '0.2em',
    textTransform : 'uppercase',
    color         : '#00d4ff',
    margin        : 0,
  },
  heading: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize  : 'clamp(2rem, 4.5vw, 3.4rem)',
    color     : '#fff',
    marginTop : '10px',
    lineHeight: 1.1,
  },
  gradientText: {
    background            : 'linear-gradient(135deg, #00d4ff, #7c3aed, #ff2d78)',
    WebkitBackgroundClip  : 'text',
    WebkitTextFillColor   : 'transparent',
    backgroundClip        : 'text',
  },
  progressTrack: {
    position      : 'absolute',
    right         : '3.5%',
    top           : '50%',
    transform     : 'translateY(-50%)',
    display       : 'flex',
    flexDirection : 'column',
    gap           : '18px',
    zIndex        : 3,
    pointerEvents : 'none',
  },
  badge: {
    display      : 'inline-flex',
    alignItems   : 'center',
    gap          : '8px',
    border       : '1px solid',
    borderRadius : '9999px',
    padding      : '5px 14px',
    marginBottom : '12px',
  },
  badgeDot: {
    width       : '6px',
    height      : '6px',
    borderRadius: '50%',
  },
  badgeLabel: {
    fontFamily    : 'Space Grotesk, sans-serif',
    fontSize      : '0.68rem',
    fontWeight    : 600,
    letterSpacing : '0.14em',
    textTransform : 'uppercase',
  },
  projectNumber: {
    fontFamily    : 'Syne, sans-serif',
    fontSize      : 'clamp(5rem, 10vw, 8rem)',
    fontWeight    : 800,
    lineHeight    : 0.85,
    margin        : '-10px 0 -12px -4px',
    userSelect    : 'none',
    pointerEvents : 'none',
  },
  projectTitle: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize  : 'clamp(2.2rem, 4.5vw, 3.5rem)',
    color     : '#fff',
    lineHeight: 1.05,
    margin    : '0 0 14px',
  },
  projectDesc: {
    fontFamily: 'Space Grotesk, sans-serif',
    fontSize  : '0.96rem',
    color     : 'rgba(148,163,184,0.9)',
    lineHeight: 1.72,
    maxWidth  : '400px',
    margin    : '0 0 18px',
  },
  tagsRow: {
    display  : 'flex',
    gap      : '8px',
    flexWrap : 'wrap',
  },
  tag: {
    fontFamily    : 'Space Grotesk, sans-serif',
    fontSize      : '0.66rem',
    fontWeight    : 600,
    letterSpacing : '0.08em',
    textTransform : 'uppercase',
    padding       : '4px 12px',
    borderRadius  : '9999px',
    background    : 'rgba(255,255,255,0.04)',
    border        : '1px solid',
  },
  cta: {
    fontFamily    : 'Space Grotesk, sans-serif',
    fontSize      : '0.82rem',
    fontWeight    : 600,
    letterSpacing : '0.06em',
    padding       : '10px 22px',
    borderRadius  : '9999px',
    cursor        : 'pointer',
    display       : 'inline-flex',
    alignItems    : 'center',
    transition    : 'all 0.3s ease',
  },
}
