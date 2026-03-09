import { MONO, colors, variants } from '../shared/theme.ts';

export default function NodeCard({ node, active, onClick, variant = 'default', children, style }) {
  const v = active ? variants.active : (variants[variant] || variants.default);

  return (
    <div
      onClick={onClick}
      style={{
        background: v.bg,
        border: `1px solid ${v.border}`,
        color: v.text,
        padding: '10px 16px',
        fontFamily: MONO,
        fontSize: 12,
        lineHeight: 1.5,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.15s ease',
        ...style,
      }}
    >
      {node && (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: children ? 8 : 0 }}>
          <span style={{ fontWeight: 700, letterSpacing: 1 }}>{node.title}</span>
          <span style={{ fontSize: 10, color: colors.info, fontFamily: MONO }}>
            §{node.sectionRef}
          </span>
        </div>
      )}
      {children}
    </div>
  );
}
