import { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)



const FIELDS = [
  { id: 'name',    label: 'Developer Name',    type: 'text',  placeholder: 'Alan Turing' },
  { id: 'email',   label: 'Email address',     type: 'email', placeholder: 'alan@ai.com' },
  { id: 'agent',   label: 'Agent Framework',   type: 'text',  placeholder: 'PyTorch, Ray RLlib...' },
  { id: 'tier',    label: 'Preferred Tier',    type: 'select', options: ['Free Sandbox', 'Pro ($49/mo)', 'Enterprise'] },
]

function NeonInput({ field }) {
  const [focused, setFocused] = useState(false)

  if (field.type === 'select') {
    return (
      <div className="relative">
        <label className="block font-grotesk text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          {field.label}
        </label>
        <select
          id={field.id}
          className="w-full glass rounded-xl px-4 py-3.5 font-grotesk text-sm text-slate-300 outline-none appearance-none"
          style={{
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.03)',
            cursor: 'none',
          }}
        >
          <option value="" className="bg-slate-900">Select option…</option>
          {field.options.map((opt) => (
            <option key={opt} value={opt} className="bg-slate-900">{opt}</option>
          ))}
        </select>
      </div>
    )
  }

  return (
    <div className="relative">
      <label htmlFor={field.id} className="block font-grotesk text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
        {field.label}
      </label>
      <input
        id={field.id}
        type={field.type}
        placeholder={field.placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full rounded-xl px-4 py-3.5 font-grotesk text-sm text-white placeholder-slate-600 outline-none transition-all duration-300"
        style={{
          background: focused ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.03)',
          border: `1px solid ${focused ? 'rgba(0,212,255,0.6)' : 'rgba(255,255,255,0.08)'}`,
          boxShadow: focused ? '0 0 20px rgba(0,212,255,0.2)' : 'none',
          cursor: 'none',
        }}
      />
    </div>
  )
}

export default function ContactSection() {
  const sectionRef = useRef(null)
  const contactRef = useRef(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    let ctx = gsap.context(() => {

      // Contact
      if (contactRef.current) {
        gsap.fromTo(contactRef.current,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: contactRef.current, start: 'top 75%' } }
        )
      }
    })
    return () => ctx.revert()
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <section id="contact" ref={sectionRef} className="relative py-32 px-4 md:px-8 lg:px-16 overflow-hidden">
      {/* Background aurora */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `
          radial-gradient(ellipse 60% 40% at 10% 20%, rgba(0,212,255,0.07) 0%, transparent 60%),
          radial-gradient(ellipse 40% 40% at 90% 80%, rgba(124,58,237,0.1) 0%, transparent 60%)
        `,
      }} />

      <div className="max-w-7xl mx-auto space-y-32">
        

        {/* REGISTRATION / CONTACT */}
        <div ref={contactRef} className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start border-t border-white/5 pt-16">
          {/* Left */}
          <div>
            <p className="section-eyebrow mb-4">Early Access</p>
            <h2 className="font-syne font-extrabold text-4xl md:text-5xl text-white leading-tight mb-6">
              Enter the<br />
              <span className="text-gradient">Arena</span>
            </h2>
            <p className="font-grotesk text-slate-400 leading-relaxed mb-8 text-base">
              The first wave of AI tournaments is starting soon. Register your developer profile to claim early access to the training sandbox and API keys.
            </p>

            <div className="flex gap-3 mt-8">
              {['Discord', 'Twitter', 'GitHub', 'Docs'].map((s) => (
                <a key={s} href="#" className="px-4 py-2 glass rounded-xl font-grotesk text-xs text-slate-400 hover:text-[#00d4ff] hover:border-[#00d4ff]/30 transition-colors duration-200" data-cursor="true">
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* Right — Form */}
          <div>
            <div className="glass rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.6), transparent)' }} />
              {sent ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4" style={{ filter: 'drop-shadow(0 0 20px #00d4ff)' }}>🎮</div>
                  <h3 className="font-syne font-bold text-2xl text-white mb-3">Access Granted</h3>
                  <p className="font-grotesk text-slate-400">Your API keys and sandbox invite will arrive shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <NeonInput field={FIELDS[0]} />
                    <NeonInput field={FIELDS[1]} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <NeonInput field={FIELDS[2]} />
                    <NeonInput field={FIELDS[3]} />
                  </div>

                  <button type="submit" className="btn-primary w-full justify-center glow-violet" data-cursor="true" style={{ background: 'rgba(0,212,255,0.1)', borderColor: 'rgba(0,212,255,0.5)', color: '#00d4ff' }}>
                    Request Access
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" /></svg>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
