export function PageHeader({ title, subtitle, action }) {
  return (
    <header style={{ marginBottom: 32, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 className="font-syne" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em', color: 'white', margin: 0 }}>
          {title}
        </h1>
        <p style={{ marginTop: 6, maxWidth: 640, color: 'rgba(200,210,230,0.5)', fontSize: 14 }}>{subtitle}</p>
      </div>
      {action ? <div style={{ flexShrink: 0 }}>{action}</div> : null}
    </header>
  )
}
