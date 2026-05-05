import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ServiceParticles from '../canvas/ServiceParticles';

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    id: 'pillar-build',
    icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><path d="M12 3L2 8l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>),
    label: 'PILLAR 01', title: 'Build Agents',
    desc: 'Develop custom AI agents using powerful sandbox environments and neural network visualization tools.',
    accent: '#00d4ff', glow: 'rgba(0,212,255,0.45)', glowDim: 'rgba(0,212,255,0.12)',
    tags: ['Training', 'Sandbox', 'RL'],
  },
  {
    id: 'pillar-compete',
    icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><polygon points="5 3 19 12 5 21 5 3"/></svg>),
    label: 'PILLAR 02', title: 'Compete in Games',
    desc: 'Deploy your agents into high-fidelity Unity ML-based environments to compete against other AI models.',
    accent: '#ff2d78', glow: 'rgba(255,45,120,0.45)', glowDim: 'rgba(255,45,120,0.12)',
    tags: ['Unity ML', 'Leaderboard', 'Tournaments'],
  },
  {
    id: 'pillar-rewards',
    icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 3"/></svg>),
    label: 'PILLAR 03', title: 'Earn Rewards',
    desc: 'Win official competitions, climb global rankings, and claim your share of massive real-world prize pools.',
    accent: '#a855f7', glow: 'rgba(168,85,247,0.45)', glowDim: 'rgba(168,85,247,0.12)',
    tags: ['Prize Pools', 'Crypto', 'Rankings'],
  },
  {
    id: 'pillar-marketplace',
    icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>),
    label: 'PILLAR 04', title: 'Marketplace',
    desc: 'Buy pre-trained agent brains, sell your winning models, or license specialized AI behaviors to teams.',
    accent: '#00d4ff', glow: 'rgba(0,212,255,0.45)', glowDim: 'rgba(0,212,255,0.12)',
    tags: ['Trade', 'License', 'Assets'],
  },
];

// Staggered initial depths and positions for the parallax effect
const BASE_POSITIONS = [
  { x: -25, y: -15, z: -200, speed: 1.0 },
  { x:  25, y:  10, z: -800, speed: 1.15 },
  { x: -15, y:  20, z: -1500, speed: 0.95 },
  { x:  20, y: -25, z: -2200, speed: 1.1 },
];

/* ── ServiceCard ─────────────────────────────────────────────────────── */
function ServiceCard({ svc, outerRef }) {
  const innerRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  
  // Quick setters for smooth mouse follow
  const xTo = useRef(null);
  const yTo = useRef(null);
  const scaleTo = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      xTo.current = gsap.quickTo(innerRef.current, "rotateX", { duration: 0.4, ease: "power3.out" });
      yTo.current = gsap.quickTo(innerRef.current, "rotateY", { duration: 0.4, ease: "power3.out" });
      scaleTo.current = gsap.quickTo(innerRef.current, "scale", { duration: 0.4, ease: "power3.out" });
    });
    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e) => {
    if (!hovered) return;
    const rect = innerRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const mx = (e.clientX - cx) / (rect.width / 2);
    const my = -(e.clientY - cy) / (rect.height / 2);
    
    // Tilt effect limits
    xTo.current(my * 12);
    yTo.current(mx * 12);
  };

  const handleMouseEnter = () => {
    setHovered(true);
    scaleTo.current(1.05);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    xTo.current(0);
    yTo.current(0);
    scaleTo.current(1);
  };

  return (
    <div
      ref={outerRef}
      className="absolute top-1/2 left-1/2 will-change-transform"
      style={{ transformStyle: 'preserve-3d', opacity: 0 }}
    >
      <div
        ref={innerRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative rounded-2xl overflow-hidden will-change-transform transition-colors duration-500"
        style={{
          width: 'clamp(300px, 28vw, 400px)',
          background: 'linear-gradient(135deg, rgba(12,14,30,0.85), rgba(7,9,20,0.95))',
          backdropFilter: 'blur(16px) saturate(180%)',
          border: `1px solid ${svc.accent}30`,
          padding: 'clamp(24px, 2.5vw, 36px)',
          boxShadow: hovered 
            ? `0 0 0 1px ${svc.accent}80, 0 0 50px ${svc.glow}, 0 0 100px ${svc.glowDim}`
            : `0 0 0 1px ${svc.accent}20, 0 0 20px ${svc.glowDim}`,
          cursor: 'pointer',
        }}
      >
        {/* Top neon edge */}
        <div 
          className="absolute top-0 left-0 right-0 h-px transition-opacity duration-500"
          style={{
            background: `linear-gradient(90deg, transparent, ${svc.accent}, transparent)`,
            opacity: hovered ? 1 : 0.3,
          }}
        />

        {/* Ambient Corner Glow */}
        <div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{ 
            background: `radial-gradient(circle at 10% 10%, ${svc.accent}20, transparent 60%)`,
            opacity: hovered ? 1 : 0.5
          }}
        />

        {/* Header */}
        <div className="flex items-start justify-between mb-6 relative z-10">
          <div 
            className="flex items-center justify-center rounded-xl transition-all duration-500"
            style={{
              width: 54, height: 54,
              background: `${svc.accent}14`, 
              border: `1px solid ${svc.accent}38`,
              color: svc.accent,
              boxShadow: hovered ? `0 0 28px ${svc.glow}` : 'none',
              transform: hovered ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            {svc.icon}
          </div>
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase mt-2" style={{ color: `${svc.accent}90` }}>
            {svc.label}
          </span>
        </div>

        {/* Title */}
        <h3 
          className="font-syne font-extrabold mb-3 relative z-10 transition-all duration-500"
          style={{
            fontSize: 'clamp(20px, 2vw, 26px)', 
            color: '#fff', 
            letterSpacing: '-0.02em',
            textShadow: hovered ? `0 0 24px ${svc.glow}` : 'none',
          }}
        >
          {svc.title}
        </h3>

        {/* Description */}
        <p 
          className="font-grotesk leading-relaxed relative z-10 mb-6"
          style={{ fontSize: 'clamp(13px, 1.2vw, 15px)', color: 'rgba(195,208,228,0.8)' }}
        >
          {svc.desc}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 relative z-10">
          {svc.tags.map(tag => (
            <span 
              key={tag} 
              className="font-mono text-[10px] tracking-wider px-2.5 py-1 rounded-md transition-colors duration-300"
              style={{ 
                background: hovered ? `${svc.accent}25` : `${svc.accent}12`, 
                border: `1px solid ${svc.accent}40`, 
                color: '#fff' 
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* System Status Footer */}
        <div className="mt-5 pt-4 relative z-10 flex items-center gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div 
            className="w-2 h-2 rounded-full transition-all duration-300" 
            style={{ 
              background: svc.accent, 
              boxShadow: hovered ? `0 0 12px ${svc.accent}` : 'none',
              animation: hovered ? 'none' : 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
            }} 
          />
          <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: `${svc.accent}80` }}>Module Active</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────────────────── */
export default function CoreServices() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardsRef = useRef([]);
  const progressRef = useRef(null);
  
  // HUD Refs
  const counterRef = useRef(null);
  const activeNameRef = useRef(null);
  const ambientRef = useRef(null);
  const dotsRef = useRef([]);

  useEffect(() => {
    let ctx = gsap.context(() => {
      
      // We will animate a proxy object to represent the Z movement of the "camera"
      const state = { cameraZ: 0, prevActiveIdx: -1 };
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=380%",   // reduced from 500% — less scroll = less jank
          scrub: 0.8,      // tighter scrub feels snappier
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        }
      });

      // Animate Camera Z
      tl.to(state, {
        cameraZ: 2800, // Enough depth to push the last card past the screen
        ease: "none",
        onUpdate: () => {
          const cz = state.cameraZ;
          let activeIdx = 0;
          let maxFocus = -1;

          // Update each card's 3D position
          cardsRef.current.forEach((card, i) => {
            if (!card) return;
            const base = BASE_POSITIONS[i];
            
            // Calculate true Z position based on camera movement and individual parallax speed
            const z = base.z + cz * base.speed;
            
            // Focus System: Maximum focus when Z is exactly 0
            const distFromCenter = Math.abs(z);
            let focus = 1 - Math.min(1, distFromCenter / 450); // Focus range: -450 to 450
            focus = Math.pow(focus, 1.8); // Ease focus curve

            if (focus > maxFocus) {
              maxFocus = focus;
              activeIdx = i;
            }

            // Bring to center when focused
            const x = base.x * (1 - focus);
            const y = base.y * (1 - focus);

            // Calculate Opacity (fade in from deep, fade out when passing camera)
            let opacity = 0;
            if (z > -1000 && z < 300) {
              if (z < -500) opacity = (z + 1000) / 500; // Fade in
              else if (z > 150) opacity = 1 - (z - 150) / 150; // Fade out past camera
              else opacity = 1;
            }

            // No filter:blur() — setting blur on scroll causes full GPU repaint every frame.
            // We express depth purely through opacity + scale, which are compositor-only ops.

            // Apply transforms efficiently via GSAP
            gsap.set(card, {
              xPercent: -50,
              yPercent: -50,
              x: `${x}vw`,
              y: `${y}vh`,
              z: z,
              opacity: opacity,
              pointerEvents: focus > 0.6 ? 'auto' : 'none',
              zIndex: Math.round(z + 5000),
              scale: 0.88 + focus * 0.17,
            });
          });

          // Update HUD directly for performance (no React re-renders)
          // ONLY update if the active index actually changed to avoid massive paint thrashing
          if (state.prevActiveIdx !== activeIdx) {
            state.prevActiveIdx = activeIdx;

            if (counterRef.current) {
              counterRef.current.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(SERVICES.length).padStart(2, '0')}`;
            }
            if (activeNameRef.current) {
              activeNameRef.current.textContent = SERVICES[activeIdx].title;
            }
            if (ambientRef.current) {
              const c = SERVICES[activeIdx].accent;
              ambientRef.current.style.background = `radial-gradient(ellipse 40% 40% at 50% 50%, ${c}25 0%, transparent 60%)`;
            }
            
            // Update Indicator Dots
            dotsRef.current.forEach((dot, i) => {
              if (!dot) return;
              const isActive = i === activeIdx;
              dot.style.background = isActive ? SERVICES[i].accent : 'rgba(255,255,255,0.15)';
              dot.style.transform = isActive ? 'scale(1.5)' : 'scale(1)';
              dot.style.boxShadow = isActive ? `0 0 10px ${SERVICES[i].accent}` : 'none';
            });
          }
        }
      }, 0);

      // Animate progress bar
      if (progressRef.current) {
        tl.to(progressRef.current, { scaleX: 1, ease: "none" }, 0);
      }

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="core-services"
      className="relative bg-[#050508] h-screen" // Deep dark tech background
    >
      <div 
        className="absolute inset-0 w-full h-full overflow-hidden flex flex-col items-center justify-center"
        style={{ perspective: '1200px' }}
      >
        {/* Cinematic Three.js Particles */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-60">
          <ServiceParticles />
        </div>

        {/* Dynamic Ambient Glow tied to active module */}
        <div 
          ref={ambientRef} 
          className="absolute inset-0 z-[1] pointer-events-none transition-colors duration-700 mix-blend-screen" 
        />

        {/* Vignette Overlay for Depth */}
        <div 
          className="absolute inset-0 pointer-events-none z-[2]"
          style={{ background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 30%, rgba(5,5,8,0.95) 100%)' }}
        />

        {/* Header Section */}
        <div className="absolute top-[8%] w-full text-center z-20 px-6">
          <p className="font-mono text-xs tracking-[0.3em] uppercase mb-4" style={{ color: '#00d4ff' }}>
            ◈ Core Platform Ecosystem
          </p>
          <h2 className="font-syne font-extrabold" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', letterSpacing: '-0.04em' }}>
            Platform{' '}
            <span style={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #7c3aed 50%, #ff2d78 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>Pillars</span>
          </h2>
        </div>

        {/* 3D Stage for Floating Cards */}
        <div
          ref={stageRef}
          className="absolute inset-0 z-10"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {SERVICES.map((svc, i) => (
            <ServiceCard
              key={svc.id}
              svc={svc}
              outerRef={el => { cardsRef.current[i] = el; }}
            />
          ))}
        </div>

        {/* HUD Bottom Interface */}
        <div className="absolute bottom-[6%] w-full z-20 px-8 md:px-16 flex items-center justify-between">
          
          {/* Module Counter & Name */}
          <div className="flex items-center gap-5 bg-black/30 backdrop-blur-md px-5 py-3 rounded-full border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#00d4ff] animate-pulse" />
              <span ref={counterRef} className="font-mono text-xs tracking-widest text-[#00d4ff]">
                01 / {String(SERVICES.length).padStart(2, '0')}
              </span>
            </div>
            <div className="h-4 w-px bg-white/10" />
            <span ref={activeNameRef} className="font-syne font-bold text-sm text-white/90 tracking-wide uppercase">
              {SERVICES[0].title}
            </span>
          </div>

          {/* Indicator Dots */}
          <div className="hidden md:flex items-center gap-3 bg-black/30 backdrop-blur-md px-4 py-3 rounded-full border border-white/5">
            {SERVICES.map((_, i) => (
              <div
                key={i}
                ref={el => { dotsRef.current[i] = el; }}
                className="w-2 h-2 rounded-full transition-all duration-400"
                style={{ background: i === 0 ? SERVICES[0].accent : 'rgba(255,255,255,0.15)' }}
              />
            ))}
          </div>

          {/* Scroll Progress Bar */}
          <div className="flex items-center gap-4 bg-black/30 backdrop-blur-md px-5 py-3 rounded-full border border-white/5">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-slate-400">Sequence</span>
            <div className="w-24 md:w-32 h-1 bg-white/10 relative overflow-hidden rounded-full">
              <div 
                ref={progressRef} 
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#00d4ff] to-[#7c3aed] w-full origin-left scale-x-0" 
              />
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
