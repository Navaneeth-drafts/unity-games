export function VPS() {
  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto font-grotesk pb-16">
      
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 tracking-tight font-syne"><span className="text-gradient">VPS</span> control center</h1>
        <p className="text-sm text-slate-400">Compare training tiers and see sample slot usage (demo).</p>
      </div>

      {/* Pricing Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Tier 1 */}
        <div className="neon-card p-6 md:p-8 flex flex-col">
          <div className="text-[10px] font-bold text-[#a7b0c8] uppercase tracking-wider mb-4 h-6 flex items-center">
            Included with agent
          </div>
          <h2 className="text-2xl font-bold text-white mb-6">Train-1</h2>
          <div className="space-y-2 mb-8 text-[#a7b0c8] text-sm flex-1">
            <p>4 vCPU</p>
            <p>—</p>
            <p>16 GB</p>
          </div>
          <div className="mb-6">
            <span className="text-3xl font-bold text-white font-serif tracking-tight">Included</span>
          </div>
          <button className="w-full neon-btn-ghost py-3">
            Current default
          </button>
        </div>

        {/* Tier 2 (Popular upgrade) */}
        <div className="neon-card p-6 md:p-8 flex flex-col relative" style={{ borderColor: 'rgba(124,58,237,0.25)', background: 'linear-gradient(135deg, rgba(124,58,237,0.06), rgba(5,5,16,0.5))', boxShadow: '0 0 30px rgba(124,58,237,0.08)' }}>
          <div className="h-6 flex items-center mb-4">
            <span className="bg-[#2d7bff]/20 text-[#2d7bff] text-[10px] font-bold px-2 py-0.5 rounded-full">
              Popular upgrade
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-6">Train-2</h2>
          <div className="space-y-2 mb-8 text-[#a7b0c8] text-sm flex-1">
            <p>8 vCPU</p>
            <p>RTX 4080</p>
            <p>32 GB</p>
          </div>
          <div className="mb-6 flex items-baseline gap-1">
            <span className="text-4xl font-bold text-white tracking-tight">$39</span>
            <span className="text-[#a7b0c8] text-sm font-mono">/mo add-on</span>
          </div>
          <button className="w-full neon-btn-primary py-3">
            Upgrade slot
          </button>
        </div>

        {/* Tier 3 */}
        <div className="neon-card p-6 md:p-8 flex flex-col">
          <div className="text-[10px] font-bold text-[#a7b0c8] uppercase tracking-wider mb-4 h-6 flex items-center">
            Esports tier
          </div>
          <h2 className="text-2xl font-bold text-white mb-6">Train-Pro</h2>
          <div className="space-y-2 mb-8 text-[#a7b0c8] text-sm flex-1">
            <p>16 vCPU</p>
            <p>A100 40GB</p>
            <p>128 GB</p>
          </div>
          <div className="mb-6 flex items-baseline gap-1">
            <span className="text-4xl font-bold text-white tracking-tight">$149</span>
            <span className="text-[#a7b0c8] text-sm font-mono">/mo add-on</span>
          </div>
          <button className="w-full bg-[#1a1c23] hover:bg-[#252830] border border-[#ffffff14] text-white text-sm font-semibold py-3 px-4 rounded-xl transition-colors">
            Upgrade slot
          </button>
        </div>

      </div>

      {/* Metrics & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Metrics & Job Queue) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Metrics Card */}
          <div className="bg-[#0b0d14] border border-[#1a233a] rounded-2xl p-6 md:p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Sample slot · Nebula-3</h2>
                <p className="text-sm text-[#a7b0c8]">Illustrative metrics for the demo.</p>
              </div>
              <div className="flex gap-3">
                <button className="bg-[#05060a] border border-[#1a233a] text-white hover:bg-[#1a1c23] text-xs font-semibold py-2 px-4 rounded-lg transition-colors">
                  Restart server
                </button>
                <button className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white text-xs font-semibold py-2 px-4 rounded-lg transition-colors shadow-[0_0_15px_rgba(139,92,246,0.2)]">
                  Upgrade plan
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              <div>
                <div className="flex justify-between text-[11px] font-medium text-[#a7b0c8] mb-2 uppercase tracking-wider">
                  <span>CPU</span>
                  <span>61%</span>
                </div>
                <div className="h-2 w-full bg-[#1a1c23] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#2d7bff] to-[#22d3ee] rounded-full w-[61%]"></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-[11px] font-medium text-[#a7b0c8] mb-2 uppercase tracking-wider">
                  <span>GPU</span>
                  <span>88%</span>
                </div>
                <div className="h-2 w-full bg-[#1a1c23] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] rounded-full w-[88%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-medium text-[#a7b0c8] mb-2 uppercase tracking-wider">
                  <span>RAM</span>
                  <span>54%</span>
                </div>
                <div className="h-2 w-full bg-[#1a1c23] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#e8b84a] to-[#fde047] rounded-full w-[54%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-medium text-[#a7b0c8] mb-2 uppercase tracking-wider">
                  <span>Storage</span>
                  <span>67%</span>
                </div>
                <div className="h-2 w-full bg-[#1a1c23] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#22c55e] to-[#34d399] rounded-full w-[67%]"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Job Queue Card */}
          <div className="bg-[#0b0d14] border border-[#1a233a] rounded-2xl p-6 md:p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white">Job queue</h2>
              <span className="text-xs text-[#a7b0c8]">Next starts in 2m</span>
            </div>

            <div className="space-y-3">
              {/* Active Job */}
              <div className="bg-[#05060a] border border-[#1a233a] rounded-xl p-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-semibold text-white">RL shard 5/7</span>
                  <span className="text-xs font-semibold text-[#2d7bff]">Running</span>
                </div>
                <div className="relative pt-4 pb-1">
                  <div className="absolute top-0 left-[70%] transform -translate-x-1/2 z-10 flex flex-col items-center">
                    <svg className="w-3.5 h-3.5 text-white fill-current drop-shadow-md" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9v6c0 3.87 3.13 7 7 7s7-3.13 7-7V9c0-3.87-3.13-7-7-7zm-1 4h2v3h-2V6z"/></svg>
                    <svg className="w-2.5 h-2.5 text-white fill-current mt-[-2px] drop-shadow-md" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>
                  </div>
                  <div className="h-1.5 w-full bg-[#1a1c23] rounded-full overflow-hidden relative z-0">
                    <div className="h-full bg-[#2d7bff] rounded-full w-[70%]"></div>
                  </div>
                </div>
              </div>

              {/* Queued Job 1 */}
              <div className="bg-[#05060a] border border-[#1a233a] rounded-xl p-4 flex justify-between items-center">
                <span className="text-sm font-medium text-white">Eval vs baseline</span>
                <span className="text-xs font-medium text-[#2d7bff]">Queued</span>
              </div>

              {/* Queued Job 2 */}
              <div className="bg-[#05060a] border border-[#1a233a] rounded-xl p-4 flex justify-between items-center">
                <span className="text-sm font-medium text-white">Export replay pack</span>
                <span className="text-xs font-medium text-[#2d7bff]">Queued</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Logs) */}
        <div className="lg:col-span-1 flex flex-col h-full">
          <div className="bg-[#0b0d14] border border-[#1a233a] rounded-2xl p-6 flex flex-col h-full min-h-[400px]">
            <h2 className="text-lg font-bold text-white mb-6">Logs</h2>
            
            <div className="flex-1 overflow-y-auto mb-6 custom-scrollbar pr-2">
              <pre className="text-[11px] md:text-xs text-[#a7b0c8] font-mono leading-loose whitespace-pre-wrap">
{`[00:12:44] healthcheck ok
[00:18:02] training job 9182 started
[00:18:03] cuda graph capture enabled
[00:24:11] autosave checkpoint
[00:31:02] queue: eval job promoted`}
              </pre>
            </div>

            <button className="w-full bg-[#05060a] border border-[#1a233a] hover:bg-[#1a1c23] text-white text-sm font-medium py-3 px-4 rounded-xl transition-colors mt-auto">
              Export logs
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
