/** Accessible "AI term" hint: keyboard focus shows full tip. */
export function TermTip({ term, tip, children }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2 }}>
      {children ?? (
        <abbr
          title={tip}
          style={{
            cursor: 'help',
            borderBottom: '1px dotted rgba(45,123,255,0.5)',
            fontWeight: 500,
            color: '#2d7bff',
            textDecoration: 'none',
          }}
        >
          {term}
        </abbr>
      )}
    </span>
  )
}
