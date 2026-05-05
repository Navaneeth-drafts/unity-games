export function GlassCard({ children, className = '', hover = true, as: Tag = 'div', style }) {
  return (
    <Tag
      className={`neon-card ${className}`.trim()}
      style={style}
    >
      {children}
    </Tag>
  )
}
