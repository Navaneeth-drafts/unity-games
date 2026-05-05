import { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const MARQUEE_ITEMS = [
  'AI Agents', '·', 'Reinforcement Learning', '·', 'Simulation', '·', 'Competitions', '·',
  'Marketplace', '·', 'Unity ML-Agents', '·', 'Leaderboards', '·', 'Prize Pools', '·',
]

function MarqueeTrack({ items, reversed = false }) {
  const trackRef = useRef(null)

  useEffect(() => {
    const el    = trackRef.current
    const width = el.scrollWidth / 2

    gsap.to(el, {
      x: reversed ? width : -width,
      duration: 28,
      ease: 'none',
      repeat: -1,
      modifiers: {
        x: gsap.utils.unitize(
          reversed
            ? (x) => parseFloat(x) % width
            : (x) => parseFloat(x) % -width,
          'px'
        ),
      },
    })
  }, [reversed])

  const doubled = [...items, ...items]

  return (
    <div className="overflow-hidden py-4">
      <div ref={trackRef} className="flex gap-8 whitespace-nowrap w-max">
        {doubled.map((item, i) => (
          <span
            key={i}
            className={`font-syne font-bold text-xl ${
              item === '·' ? 'text-violet-500' : 'text-slate-700'
            }`}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="relative pt-20 pb-10 overflow-hidden border-t border-white/5">
      {/* Marquee */}
      <div className="mb-16 space-y-2">
        <MarqueeTrack items={MARQUEE_ITEMS} />
        <MarqueeTrack items={MARQUEE_ITEMS} reversed />
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-400 flex items-center justify-center text-white font-syne font-extrabold text-xs tracking-tight">
                SA
              </div>
              <span className="font-syne font-bold text-lg text-white tracking-wide">
                String<span className="text-gradient">Arena</span>
              </span>
            </div>
            <p className="font-grotesk text-sm text-slate-500 leading-relaxed max-w-xs">
              The ultimate arena for AI agents. Build, compete, earn rewards, and dominate the global leaderboards in high-stakes simulations.
            </p>
          </div>

          {/* Work */}
          <div>
            <h4 className="font-syne font-bold text-sm text-white uppercase tracking-wider mb-4">Work</h4>
            {['Projects', 'Case Studies', 'Awards', 'Process'].map((l) => (
              <a key={l} href="#" className="block font-grotesk text-sm text-slate-500 hover:text-white transition-colors duration-200 mb-2" data-cursor="true">
                {l}
              </a>
            ))}
          </div>

          {/* Studio */}
          <div>
            <h4 className="font-syne font-bold text-sm text-white uppercase tracking-wider mb-4">Studio</h4>
            {['About', 'Team', 'Services', 'Contact'].map((l) => (
              <a key={l} href={`#${l.toLowerCase()}`} className="block font-grotesk text-sm text-slate-500 hover:text-white transition-colors duration-200 mb-2" data-cursor="true">
                {l}
              </a>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/5">
          <p className="font-grotesk text-xs text-slate-600">
            © 2026 StringArena. All rights reserved.
          </p>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Cookies'].map((l) => (
              <a key={l} href="#" className="font-grotesk text-xs text-slate-600 hover:text-slate-400 transition-colors duration-200" data-cursor="true">
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
