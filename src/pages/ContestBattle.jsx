import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { PushBlockArena } from '../components/arena/PushBlockArena'

/**
 * ContestBattle — Full-screen 3D match viewer with scorecard below.
 *
 * Layout: vertical flex column.
 *   - Top: 16:9 aspect-ratio container holding the Three.js canvas
 *   - Bottom: scrollable scorecard / leaderboard in normal document flow
 */
export function ContestBattle() {
  const { contestId } = useParams()
  const [gameState, setGameState] = useState(null)
  const wsRef = useRef(null)

  // Connect to WebSocket for live match state
  useEffect(() => {
    let destroyed = false
    let reconnectTimer = null
    let connectDelay = null

    function connect() {
      if (destroyed) return
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
      const wsUrl = `${proto}://${window.location.host}/pushblock/ws/demo`
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        if (destroyed) { ws.close(); return }
      }
      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data)
          setGameState(data)
        } catch { /* ignore parse errors */ }
      }
      ws.onerror = () => {}
      ws.onclose = () => {
        if (!destroyed) {
          reconnectTimer = setTimeout(connect, 2500)
        }
      }
    }

    connectDelay = setTimeout(connect, 150)
    return () => {
      destroyed = true
      clearTimeout(connectDelay)
      clearTimeout(reconnectTimer)
      const ws = wsRef.current
      wsRef.current = null
      if (ws) ws.close()
    }
  }, [contestId])

  const agents = gameState?.agents ? Object.values(gameState.agents) : []
  const sorted = [...agents].sort((a, b) => b.score - a.score)
  const winnerId = gameState?.winner_id

  return (
    <div style={styles.root}>
      {/* Back link */}
      <div style={{ marginBottom: 12 }}>
        <Link to="/app/contests" style={styles.backLink}>← Back to Contests</Link>
      </div>

      <h1 className="dash-heading" style={{ fontSize: 22, marginBottom: 12 }}>
        Contest #{contestId} — Battle
      </h1>

      {/* 3D Canvas — 16:9 aspect ratio container */}
      <div style={styles.canvasContainer}>
        {/* HUD overlays */}
        <div style={styles.hudTopLeft}>
          <div style={styles.hudBadge}>
            <span style={styles.hudLabel}>CURRENT SECTOR</span>
            <span style={styles.hudValue}>SECTOR_7G_STABLE</span>
          </div>
          <div style={styles.hudBadge}>
            <span style={styles.hudLabel}>SIMULATION SPEED</span>
            <span style={styles.hudValue}>1.0x (RT)</span>
          </div>
        </div>

        {winnerId && (
          <div style={styles.winOverlay}>
            <div style={styles.winText}>🏆 MATCH COMPLETE</div>
            <div style={styles.winSub}>
              Winner: {gameState.agents[winnerId]?.name || winnerId}
            </div>
          </div>
        )}

        {/* Live leader badge */}
        {sorted.length > 0 && !winnerId && (
          <div style={styles.leaderBadge}>
            <span style={styles.leaderLabel}>LIVE_LEADER</span>
            <span style={styles.leaderName}>{sorted[0].name}</span>
          </div>
        )}

        <PushBlockArena gameState={gameState} />
      </div>

      {/* Scorecard — below canvas, normal document flow */}
      <div style={styles.scorecard}>
        <div style={styles.scorecardHeader}>
          <h3 style={styles.scorecardTitle}>LIVE SCORECARD</h3>
          <span style={styles.tickBadge}>
            Tick {gameState?.tick || 0} / {gameState?.max_ticks || 1000}
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Agent</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Score</th>
                <th style={{ ...styles.th, textAlign: 'center' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((agent, i) => (
                <tr key={agent.id} style={{
                  ...styles.tr,
                  ...(agent.id === winnerId ? styles.trWinner : {}),
                  ...(!agent.alive ? styles.trDead : {}),
                }}>
                  <td style={styles.td}>
                    <span style={styles.rank}>{String(i + 1).padStart(2, '0')}</span>
                  </td>
                  <td style={styles.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: 4,
                        background: agent.color + '22',
                        border: `2px solid ${agent.color}66`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: agent.color, fontWeight: 900, fontSize: 11,
                      }}>
                        {agent.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, color: '#fff', fontSize: 13, textTransform: 'uppercase' }}>
                          {agent.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ ...styles.td, textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, color: '#00f2ff', fontSize: 15 }}>
                    {agent.score?.toFixed(1) || '0.0'}
                  </td>
                  <td style={{ ...styles.td, textAlign: 'center' }}>
                    {agent.id === winnerId ? (
                      <span style={styles.statusWinner}>🏆 WINNER</span>
                    ) : agent.alive ? (
                      <span style={styles.statusAlive}>ACTIVE</span>
                    ) : (
                      <span style={styles.statusDead}>ELIMINATED</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Platform status bar */}
        {gameState && (
          <div style={styles.platformBar}>
            <span style={styles.platformLabel}>PLATFORM RADIUS</span>
            <div style={styles.platformTrack}>
              <div style={{
                ...styles.platformFill,
                width: `${(gameState.platform_radius / 9.0) * 100}%`,
                background: gameState.platform_radius < 4 ? '#ff3300' : '#00f2ff',
              }} />
            </div>
            <span style={styles.platformValue}>{gameState.platform_radius?.toFixed(1)}</span>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- Inline styles (dark arena theme) ---------- */
const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    maxWidth: 1200,
    margin: '0 auto',
  },
  backLink: {
    color: '#a7b0c8',
    textDecoration: 'none',
    fontSize: 13,
    fontWeight: 600,
  },
  canvasContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: '16 / 9',
    minHeight: 400,
    borderRadius: 10,
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,0.08)',
    background: '#05060b',
  },
  hudTopLeft: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 20,
    display: 'flex',
    gap: 8,
    pointerEvents: 'none',
  },
  hudBadge: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    background: 'rgba(0,0,0,0.7)',
    backdropFilter: 'blur(8px)',
    padding: '8px 14px',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  hudLabel: {
    fontSize: 8,
    fontWeight: 900,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: '#00f2ff',
  },
  hudValue: {
    fontSize: 13,
    fontWeight: 900,
    color: '#fff',
    fontFamily: 'monospace',
  },
  winOverlay: {
    position: 'absolute',
    inset: 0,
    zIndex: 30,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(0,0,0,0.6)',
    backdropFilter: 'blur(4px)',
    pointerEvents: 'none',
  },
  winText: {
    fontSize: 32,
    fontWeight: 900,
    color: '#ffd700',
    textShadow: '0 0 40px rgba(255,215,0,0.5)',
    letterSpacing: '0.1em',
  },
  winSub: {
    fontSize: 18,
    fontWeight: 700,
    color: '#fff',
    marginTop: 8,
  },
  leaderBadge: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    zIndex: 20,
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    background: 'rgba(0,0,0,0.8)',
    backdropFilter: 'blur(8px)',
    padding: '10px 18px',
    border: '1px solid rgba(0,242,255,0.3)',
    borderRight: '3px solid #00f2ff',
    pointerEvents: 'none',
  },
  leaderLabel: {
    fontSize: 9,
    fontWeight: 900,
    letterSpacing: '0.3em',
    color: '#00f2ff',
  },
  leaderName: {
    fontSize: 18,
    fontWeight: 900,
    color: '#fff',
    letterSpacing: '0.05em',
  },
  scorecard: {
    marginTop: 16,
    background: 'rgba(10,12,20,0.95)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 10,
    padding: '20px 24px',
    backdropFilter: 'blur(12px)',
  },
  scorecardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  scorecardTitle: {
    fontSize: 11,
    fontWeight: 900,
    letterSpacing: '0.3em',
    color: '#00f2ff',
    textTransform: 'uppercase',
    margin: 0,
  },
  tickBadge: {
    fontSize: 10,
    fontWeight: 800,
    fontFamily: 'monospace',
    color: 'rgba(255,255,255,0.4)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    padding: '10px 16px',
    fontSize: 9,
    fontWeight: 900,
    letterSpacing: '0.25em',
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.3)',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    textAlign: 'left',
  },
  tr: {
    transition: 'background 0.2s',
    borderBottom: '1px solid rgba(255,255,255,0.04)',
  },
  trWinner: {
    background: 'rgba(255,215,0,0.06)',
  },
  trDead: {
    opacity: 0.4,
  },
  td: {
    padding: '10px 16px',
  },
  rank: {
    fontFamily: 'monospace',
    fontWeight: 900,
    color: 'rgba(0,242,255,0.4)',
    fontSize: 14,
  },
  statusAlive: {
    fontSize: 9,
    fontWeight: 900,
    padding: '4px 10px',
    borderRadius: 3,
    background: 'rgba(34,197,94,0.1)',
    border: '1px solid rgba(34,197,94,0.3)',
    color: '#22c55e',
    letterSpacing: '0.15em',
  },
  statusDead: {
    fontSize: 9,
    fontWeight: 900,
    padding: '4px 10px',
    borderRadius: 3,
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    color: '#ef4444',
    letterSpacing: '0.15em',
    textDecoration: 'line-through',
  },
  statusWinner: {
    fontSize: 9,
    fontWeight: 900,
    padding: '4px 10px',
    borderRadius: 3,
    background: 'rgba(255,215,0,0.1)',
    border: '1px solid rgba(255,215,0,0.3)',
    color: '#ffd700',
    letterSpacing: '0.15em',
  },
  platformBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    padding: '10px 0',
    borderTop: '1px solid rgba(255,255,255,0.06)',
  },
  platformLabel: {
    fontSize: 9,
    fontWeight: 900,
    letterSpacing: '0.2em',
    color: 'rgba(255,255,255,0.3)',
    whiteSpace: 'nowrap',
  },
  platformTrack: {
    flex: 1,
    height: 4,
    background: 'rgba(255,255,255,0.06)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  platformFill: {
    height: '100%',
    borderRadius: 2,
    transition: 'width 0.3s, background 0.5s',
  },
  platformValue: {
    fontSize: 12,
    fontWeight: 800,
    fontFamily: 'monospace',
    color: '#fff',
    minWidth: 32,
    textAlign: 'right',
  },
}
