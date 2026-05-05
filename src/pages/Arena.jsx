import { useState, useEffect, useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Box, Plane, Text, ContactShadows, Environment, Float, Trail } from '@react-three/drei'
import * as THREE from 'three'

// --- 3D Components ---

function Agent({ agent, isLeader, isPaused, isThermal }) {
  const meshRef = useRef()
  
  useFrame((state, delta) => {
    if (meshRef.current && !isPaused) {
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, agent.targetPos[0], 0.1)
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, agent.targetPos[2], 0.1)
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, agent.targetPos[1], 0.1)
    }
  })

  // Thermal Colors
  const normalColor = agent.color
  const thermalColor = isLeader ? "#ff0000" : "#ffaa00"

  return (
    <group>
      <Trail
        width={isThermal ? 2 : 1}
        length={isThermal ? 12 : 8}
        color={isThermal ? "#ff4400" : agent.color}
        attenuation={(t) => t * t}
      >
        <Float speed={isPaused ? 0 : 2} rotationIntensity={0.5} floatIntensity={0.5}>
          <Box ref={meshRef} args={agent.size} castShadow>
            <meshStandardMaterial 
              color={isThermal ? thermalColor : normalColor} 
              emissive={isThermal ? thermalColor : normalColor} 
              emissiveIntensity={isThermal ? 2.0 : (isLeader ? 1.0 : 0.4)}
              roughness={0.1}
              metalness={0.9}
            />
          </Box>
        </Float>
      </Trail>
      {/* Dynamic Label */}
      <Text
        position={[agent.targetPos[0], agent.targetPos[1] + 1.8, agent.targetPos[2]]}
        fontSize={0.4}
        color={isThermal ? "#ffaa00" : "white"}
        anchorX="center"
        anchorY="middle"
      >
        {agent.name}
      </Text>
    </group>
  )
}

function Controls({ isPaused }) {
  const { camera, gl } = useThree()
  const controlsRef = useRef()

  useFrame(() => {
    if (controlsRef.current && !isPaused) {
      controlsRef.current.update()
    }
  })

  return (
    <OrbitControls 
      ref={controlsRef}
      enableZoom={true} 
      enablePan={false} 
      autoRotate={!isPaused}
      autoRotateSpeed={1.2}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 4}
      makeDefault
    />
  )
}

function GridWorldSim({ agents, leaderId, isPaused, isThermal }) {
  return (
    <Canvas shadows camera={{ position: [12, 12, 12], fov: 40 }}>
      <color attach="background" args={[isThermal ? '#1a0500' : '#05060b']} />
      <fog attach="fog" args={[isThermal ? '#1a0500' : '#05060b', 15, 30]} />
      
      <ambientLight intensity={isThermal ? 0.05 : 0.2} />
      <spotLight position={[10, 20, 10]} angle={0.2} penumbra={1} intensity={isThermal ? 0.5 : 1.5} castShadow />
      <pointLight position={[-10, 5, -10]} intensity={isThermal ? 2 : 1.5} color={isThermal ? "#ff4400" : "#8b5cf6"} />
      <pointLight position={[10, 5, 10]} intensity={isThermal ? 1 : 1} color={isThermal ? "#ff0000" : "#0ea5e9"} />
      
      <Controls isPaused={isPaused} />
      
      <Environment preset={isThermal ? "night" : "city"} />

      <group position={[0, -0.01, 0]}>
        <Plane args={[18, 18]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <meshStandardMaterial color={isThermal ? "#050000" : "#0a0c12"} metalness={0.8} roughness={0.2} />
        </Plane>
        <gridHelper args={[18, 18, isThermal ? '#441100' : '#1e293b', isThermal ? '#110000' : '#0f172a']} position={[0, 0.02, 0]} />
        
        <ContactShadows 
          position={[0, 0.01, 0]} 
          opacity={isThermal ? 0.8 : 0.6} 
          scale={20} 
          blur={2.5} 
          far={4.5} 
        />
      </group>

      {/* Cyberpunk Borders */}
      <Box args={[18.5, 0.5, 0.2]} position={[0, 0.25, -9.2]}><meshStandardMaterial color={isThermal ? "#441100" : "#1e293b"} emissive={isThermal ? "#ff4400" : "#1e293b"} emissiveIntensity={0.5} /></Box>
      <Box args={[18.5, 0.5, 0.2]} position={[0, 0.25, 9.2]}><meshStandardMaterial color={isThermal ? "#441100" : "#1e293b"} emissive={isThermal ? "#ff4400" : "#1e293b"} emissiveIntensity={0.5} /></Box>
      <Box args={[0.2, 0.5, 18.5]} position={[-9.2, 0.25, 0]}><meshStandardMaterial color={isThermal ? "#441100" : "#1e293b"} emissive={isThermal ? "#ff4400" : "#1e293b"} emissiveIntensity={0.5} /></Box>
      <Box args={[0.2, 0.5, 18.5]} position={[9.2, 0.25, 0]}><meshStandardMaterial color={isThermal ? "#441100" : "#1e293b"} emissive={isThermal ? "#ff4400" : "#1e293b"} emissiveIntensity={0.5} /></Box>

      {/* Render Agents */}
      {agents.map(agent => (
        <Agent key={agent.id} agent={agent} isLeader={agent.id === leaderId} isPaused={isPaused} isThermal={isThermal} />
      ))}
    </Canvas>
  )
}

// --- Main Arena Component ---

export function Arena() {
  const [commentaryOn, setCommentaryOn] = useState(true)
  const [simSpeed, setSimSpeed] = useState(1)
  const [isPaused, setIsPaused] = useState(false)
  const [isThermal, setIsThermal] = useState(false)

  // Simulation State
  const [agents, setAgents] = useState([
    { id: 'quartz', name: 'Quartz Drone', pos: [-2, 0.75, -2], targetPos: [-2, 0.75, -2], color: "#ef4444", size: [1.2, 1.2, 1.2], score: 460, w: 35, l: 27, momentum: 93, lastAction: 'Idle' },
    { id: 'aurora', name: 'Aurora-7', pos: [-3, 0.4, 2], targetPos: [-3, 0.4, 2], color: "#0ea5e9", size: [0.8, 0.8, 0.8], score: 452, w: 33, l: 29, momentum: 88, lastAction: 'Idle' },
    { id: 'pulse', name: 'Pulse Nine', pos: [3, 0.4, -1], targetPos: [3, 0.4, -1], color: "#8b5cf6", size: [0.8, 0.8, 0.8], score: 421, w: 30, l: 32, momentum: 76, lastAction: 'Idle' },
    { id: 'ironclad', name: 'Ironclad-v2', pos: [2, 0.4, 4], targetPos: [2, 0.4, 4], color: "#22c55e", size: [1, 1, 1], score: 388, w: 27, l: 35, momentum: 62, lastAction: 'Idle' },
    { id: 'nebula', name: 'Nebula-X', pos: [-1, 0.4, 5], targetPos: [-1, 0.4, 5], color: "#d946ef", size: [0.7, 0.7, 0.7], score: 310, w: 20, l: 40, momentum: 45, lastAction: 'Idle' }
  ])

  const [commentary, setCommentary] = useState([
    "Arena initialized. Waiting for agent deployments...",
    "Strategic monitoring active. 5/5 agents in sector."
  ])

  const leaderId = [...agents].sort((a, b) => b.score - a.score)[0].id

  // Simulation Logic: "Decision Engine"
  useEffect(() => {
    if (isPaused) return;

    const runDecisionTick = () => {
      setAgents(prev => {
        let nextAgents = prev.map(agent => {
          if (Math.random() > 0.8) {
            const boundary = 7.5
            const tx = (Math.random() - 0.5) * boundary * 2
            const tz = (Math.random() - 0.5) * boundary * 2
            return { ...agent, targetPos: [tx, agent.pos[1], tz], lastAction: 'Moving' }
          }
          return agent
        })

        if (Math.random() > 0.7) {
          const idxA = Math.floor(Math.random() * nextAgents.length)
          let idxB = Math.floor(Math.random() * nextAgents.length)
          while (idxA === idxB) idxB = Math.floor(Math.random() * nextAgents.length)

          const winner = Math.random() > 0.5 ? idxA : idxB
          const loser = winner === idxA ? idxB : idxA

          nextAgents[winner].score += 5
          nextAgents[winner].w += 1
          nextAgents[winner].momentum = Math.min(100, nextAgents[winner].momentum + 2)
          nextAgents[winner].lastAction = 'Win'

          nextAgents[loser].l += 1
          nextAgents[loser].momentum = Math.max(10, nextAgents[loser].momentum - 3)
          nextAgents[loser].lastAction = 'Loss'

          if (commentaryOn) {
            const msg = `${nextAgents[winner].name} wins match against ${nextAgents[loser].name} (+5 pts)`
            setCommentary(prevComm => [msg, ...prevComm.slice(0, 10)])
          }
        }

        return nextAgents
      })
    }

    const interval = setInterval(runDecisionTick, 1500 / simSpeed)
    return () => clearInterval(interval)
  }, [simSpeed, commentaryOn, isPaused])

  return (
    <div className="p-6 md:p-8 max-w-[1400px] mx-auto font-sans pb-16 text-white">
      
      {/* Header */}
      <header className="neon-page-header flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="neon-page-title neon-heading-gradient">
            Arena <span className="text-white/20">Command</span>
          </h1>
          <p className="neon-page-subtitle">Tactical monitoring of Sector 7-G. High-fidelity autonomous agent simulations active.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="status-indicator animate-flicker">
            <span className="status-dot"></span>
            <span className="status-label">{isPaused ? 'Sim Suspended' : 'Live Broadcast'}</span>
          </div>
          <button 
             onClick={() => setIsPaused(!isPaused)}
             className={`neon-btn-outline !py-2 !px-6 ${isPaused ? 'border-yellow-500 text-yellow-500' : ''}`}
          >
            {isPaused ? 'Resume Sync' : 'Halt Sync'}
          </button>
        </div>
      </header>

      {/* Grid Content */}
      <div className="grid gap-6 xl:grid-cols-[1.15fr_380px] mb-6">
        
        {/* Left Col (Live Sim) */}
        <div className={`arena-frame rounded-lg shadow-2xl flex flex-col min-h-[600px] transition-all duration-700 ${isThermal ? 'border-orange-500/30' : 'border-white/10'}`}>
          <div className="arena-corner arena-corner-tl"></div>
          <div className="arena-corner arena-corner-tr"></div>
          <div className="arena-corner arena-corner-bl"></div>
          <div className="arena-corner arena-corner-br"></div>

          <div className="relative z-10 w-full flex-1">
             <div className="absolute inset-0 z-10">
                <GridWorldSim agents={agents} leaderId={leaderId} isPaused={isPaused} isThermal={isThermal} />
             </div>
             
             {/* Overlays */}
             <div className="pointer-events-none absolute left-8 top-8 z-30 flex flex-col gap-4">
                <div className={`inline-flex items-center gap-3 rounded-sm px-4 py-2 text-[10px] font-black uppercase tracking-[0.25em] text-white border transition-all duration-500 ${isPaused ? 'bg-yellow-600/20 border-yellow-500/40' : (isThermal ? 'bg-orange-600/20 border-orange-500/40' : 'bg-cyan-600/20 border-cyan-500/40')}`}>
                   <span className={`h-2 w-2 rounded-full ${isPaused ? 'bg-yellow-500' : 'bg-white animate-pulse'}`}></span>
                   {isPaused ? 'FEED_PAUSED' : (isThermal ? 'THERMAL_OVERRIDE' : 'LIVE_SPECTATE')}
                </div>
                <div className="bg-black/60 backdrop-blur-md p-4 border border-white/5 rounded-sm min-w-[200px]">
                   <div className="flex justify-between text-[10px] font-mono text-cyan-400 mb-2">
                      <span>SYNC_STABILITY</span>
                      <span>99.9%</span>
                   </div>
                   <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-400 animate-pulse" style={{ width: '99.9%' }}></div>
                   </div>
                </div>
             </div>

             <div className="absolute bottom-8 left-8 right-8 z-30">
                <div className="flex flex-wrap items-stretch justify-center gap-4 sm:justify-between pointer-events-auto">
                   {agents.slice(0, 3).map(agent => (
                     <div key={agent.id} className={`flex-1 min-w-[180px] p-5 border transition-all duration-500 ${agent.id === leaderId ? 'bg-cyan-500/10 border-cyan-500/40' : 'bg-black/80 border-white/5'} backdrop-blur-2xl`}>
                        <div className="flex justify-between items-start mb-4">
                           <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">{agent.id === leaderId ? 'Leader' : 'Combatant'}</span>
                           <div className={`h-1.5 w-1.5 rounded-full ${agent.lastAction === 'Win' ? 'bg-cyan-400 shadow-[0_0_10px_var(--neon-cyan)]' : 'bg-white/10'}`}></div>
                        </div>
                        <div className="text-xl font-black text-white mb-1 uppercase tracking-tight">{agent.name}</div>
                        <div className="font-mono text-sm text-cyan-400 font-bold mb-4">{agent.score} PTS</div>
                        <div className="neon-progress-track">
                           <div className={`neon-progress-fill ${agent.id === leaderId ? 'neon-progress-fill--cyan' : 'neon-progress-fill--violet'}`} style={{ width: `${agent.momentum}%` }}></div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
          
          <div className="flex items-center gap-8 bg-black/90 border-t border-white/10 px-8 py-5 relative z-40">
            <div className="flex items-center gap-3">
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Spectator Count: 14.2k</span>
            </div>
            <div className="flex gap-6 ml-auto">
               <button className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all ${isThermal ? 'text-orange-400' : 'text-white/40 hover:text-cyan-400'}`} onClick={() => setIsThermal(!isThermal)}>
                 [ {isThermal ? 'DISENGAGE_THERMAL' : 'ENGAGE_THERMAL'} ]
               </button>
               <div className="flex items-center gap-2 bg-white/5 rounded-sm p-1">
                  {[1, 2].map(s => (
                    <button key={s} onClick={() => setSimSpeed(s)} className={`px-3 py-1 text-[10px] font-black rounded-sm transition-all ${simSpeed === s ? 'bg-cyan-500 text-black' : 'text-white/40 hover:text-white'}`}>{s}X</button>
                  ))}
               </div>
            </div>
          </div>
        </div>


        {/* Right Col (Sidebar) */}
        <div className="space-y-6">
          
          {/* Performance stats */}
          <div className="neon-card !p-8 group">
            <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em] mb-6">Arena Resources</h3>
            <div className="space-y-6">
               <div>
                  <div className="flex justify-between text-[10px] uppercase font-black text-white/40 mb-3 tracking-widest">
                     <span>Computational Load</span>
                     <span className="text-white">82%</span>
                  </div>
                  <div className="neon-progress-track">
                     <div className="neon-progress-fill neon-progress-fill--cyan" style={{ width: '82%' }}></div>
                  </div>
               </div>
               <div>
                  <div className="flex justify-between text-[10px] uppercase font-black text-white/40 mb-3 tracking-widest">
                     <span>Prediction Confidence</span>
                     <span className="text-white">54%</span>
                  </div>
                  <div className="neon-progress-track">
                     <div className="neon-progress-fill neon-progress-fill--violet" style={{ width: '54%' }}></div>
                  </div>
               </div>
            </div>
          </div>

          {/* AI commentary */}
          <div className="neon-card !p-8 flex flex-col h-[380px]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em]">Tactical Intel</h3>
              <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_rgba(0,242,255,1)]"></span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {commentary.map((msg, i) => (
                <div key={i} className={`tactical-intel-card ${i === 0 ? 'border-cyan-400 bg-cyan-500/5' : 'border-white/10'}`}>
                  <div className="flex items-center gap-3 mb-2">
                     <span className="font-mono text-[9px] font-black text-cyan-400/40 uppercase tracking-widest">
                        [{new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                     </span>
                     {i === 0 && !isPaused && <span className="h-1 w-1 rounded-full bg-cyan-400 animate-ping"></span>}
                  </div>
                  <div className="text-[11px] leading-relaxed font-bold tracking-tight text-white/90">{msg}</div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Leaderboard Table */}
      <div className="neon-card !p-0">
        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
           <div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Arena Leaderboard</h3>
              <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold mt-2">Season 04 Tactical Performance Ranking</p>
           </div>
           <div className="neon-stat neon-stat--live animate-neon-pulse">
              Active Session
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-white/[0.03] text-[9px] uppercase font-black tracking-[0.3em] text-white/40">
              <tr>
                <th className="px-8 py-6">Pos</th>
                <th className="px-8 py-6">Agent Signature</th>
                <th className="px-8 py-6 text-right">Combat Score</th>
                <th className="px-8 py-6 text-right">W/L Record</th>
                <th className="px-8 py-6">Sync Rate</th>
                <th className="px-8 py-6">Tier Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[...agents].sort((a, b) => b.score - a.score).map((agent, i) => (
                <tr key={agent.id} className={`transition-all duration-300 hover:bg-cyan-400/[0.03] ${agent.id === leaderId ? 'bg-cyan-400/[0.02]' : ''}`}>
                  <td className="px-8 py-6 font-mono font-black text-cyan-400/40 text-lg">{String(i + 1).padStart(2, '0')}</td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-5">
                       <div className="h-11 w-11 rounded-sm flex items-center justify-center font-black text-sm border transition-all shadow-lg" style={{ backgroundColor: agent.color + '15', color: agent.color, borderColor: agent.color + '44' }}>
                          {agent.name.charAt(0)}
                       </div>
                       <div>
                          <div className="font-black text-white tracking-tight uppercase">{agent.name}</div>
                          <div className="text-[9px] text-white/30 uppercase font-black tracking-widest mt-1">Uplink: Active</div>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right font-mono font-black text-cyan-400 text-xl tracking-tighter">{agent.score}</td>
                  <td className="px-8 py-6 text-right font-mono text-xs">
                     <span className="text-cyan-400 font-black">{agent.w}</span>
                     <span className="text-white/10 mx-3">/</span>
                     <span className="text-magenta-400 font-black" style={{ color: 'var(--neon-magenta)' }}>{agent.l}</span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                       <div className="h-1 w-24 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan-400 shadow-[0_0_10px_var(--neon-cyan)]" style={{ width: `${agent.momentum}%` }}></div>
                       </div>
                       <span className="font-mono text-[10px] font-black text-white/40">{agent.momentum}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                     <span className={`text-[9px] font-black uppercase px-4 py-2 rounded-sm border transition-all ${agent.id === leaderId ? 'bg-cyan-400/10 border-cyan-400/50 text-cyan-400 shadow-[0_0_15px_rgba(0,242,255,0.2)]' : 'bg-white/5 border-white/10 text-white/30'}`}>
                        {agent.id === leaderId ? 'Prime Guard' : 'Standard'}
                     </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
