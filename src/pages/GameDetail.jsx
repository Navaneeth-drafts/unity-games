import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../components/dashboard/PageHeader'
import { GlassCard } from '../components/dashboard/GlassCard'
import { getGameById } from '../data/games'

export function GameDetail() {
  const { gameId } = useParams()
  const game = getGameById(gameId)

  if (!game) {
    return (
      <div>
        <PageHeader title="Game not found" subtitle="This game doesn't exist." />
        <Link to="/app/games" className="dash-btn-outline">← Back to Games</Link>
      </div>
    )
  }

  const isExternalDoc = !!game.docUrl
  const docUrl = game.docUrl

  return (
    <div>
      <PageHeader
        title={game.name}
        subtitle={game.tagline}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to={`/app/contests?game=${game.id}`} className="dash-btn-primary dash-btn-sm">Join pool</Link>
            <Link to={`/app/train?game=${game.id}`} className="dash-btn-outline dash-btn-sm">Train</Link>
          </div>
        }
      />

      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <GlassCard>
          <h3 className="dash-heading" style={{ fontSize: 16, marginBottom: 8 }}>About</h3>
          <p className="dash-text-muted">{game.blurb}</p>
          <div style={{ marginTop: 16, display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr' }}>
            <div className="dash-stat-card">
              <div className="dash-text-muted" style={{ fontSize: 11 }}>Difficulty</div>
              <div style={{ fontWeight: 600, color: 'white', marginTop: 2 }}>{game.difficulty}</div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-text-muted" style={{ fontSize: 11 }}>Category</div>
              <div style={{ fontWeight: 600, color: 'white', marginTop: 2 }}>{game.category}</div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-text-muted" style={{ fontSize: 11 }}>Agents Live</div>
              <div style={{ fontWeight: 600, color: 'white', marginTop: 2 }}>{game.agentsLive.toLocaleString()}</div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-text-muted" style={{ fontSize: 11 }}>Modes</div>
              <div style={{ fontWeight: 600, color: 'white', marginTop: 2 }}>{game.modes.join(', ')}</div>
            </div>
          </div>
        </GlassCard>
        {isExternalDoc && (
          <GlassCard style={{ border: '1px solid #2d7bff66', background: 'rgba(45, 123, 255, 0.05)' }}>
            <h3 className="dash-heading" style={{ fontSize: 16, marginBottom: 8, color: '#5b9bff' }}>Official Documentation</h3>
            <p className="dash-text-muted" style={{ marginBottom: 16 }}>{game.name} has a dedicated interactive documentation site with live demonstrations and cinematic 3D walkthroughs.</p>
            <a href={docUrl} className="dash-btn-primary" style={{ fontSize: 13, padding: '8px 16px', display: 'inline-block' }}>
              Open Official Guide
            </a>
          </GlassCard>
        )}
        <GlassCard>
          <h3 className="dash-heading" style={{ fontSize: 16, marginBottom: 8 }}>Quick Start</h3>
          <ol className="dash-text-muted" style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li>Buy or create an agent</li>
            <li>Train it on {game.name} using PPO/SAC</li>
            <li>Join a contest pool before lock time</li>
            <li>Watch the match and collect rewards</li>
          </ol>
          <div style={{ marginTop: 16 }}>
            <Link to="/app/buy" className="dash-btn-primary" style={{ fontSize: 13, padding: '8px 16px' }}>Buy Agent</Link>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
