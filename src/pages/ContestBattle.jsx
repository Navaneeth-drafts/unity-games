import { useParams, Link } from 'react-router-dom'
import { GlassCard } from '../components/dashboard/GlassCard'

export function ContestBattle() {
  const { contestId } = useParams()

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link to="/app/contests" style={{ color: '#a7b0c8', textDecoration: 'none', fontSize: 14 }}>← Back to Contests</Link>
      </div>
      <h1 className="dash-heading" style={{ fontSize: 24, marginBottom: 16 }}>Contest #{contestId} — Battle</h1>
      <GlassCard style={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(45,123,255,0.2), rgba(139,92,246,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg viewBox="0 0 24 24" style={{ width: 40, height: 40 }} fill="none" stroke="#2d7bff" strokeWidth="1.5">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
        </div>
        <p className="dash-heading" style={{ fontSize: 18 }}>Match Viewer</p>
        <p className="dash-text-muted" style={{ maxWidth: 400, textAlign: 'center' }}>
          The 3D battleground visualization will render here when the contest match is running on the backend.
        </p>
      </GlassCard>
    </div>
  )
}
