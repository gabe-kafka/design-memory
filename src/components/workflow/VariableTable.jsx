import { MONO, colors } from '../shared/theme.ts';

export default function VariableTable({ variables }) {
  if (!variables || variables.length === 0) return null;

  return (
    <div style={{ marginTop: 12 }}>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 10,
          color: colors.info,
          marginBottom: 6,
          letterSpacing: 1,
        }}
      >
        VARIABLE DEFINITIONS
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 10,
          color: colors.textMuted,
          lineHeight: 1.8,
          display: 'grid',
          gridTemplateColumns: '100px 1fr auto',
          gap: '2px 12px',
        }}
      >
        {variables.map((v) => (
          <div key={v.symbol} style={{ display: 'contents' }}>
            <div style={{ color: colors.accent }}>{v.symbol}</div>
            <div>{v.description || v.name}</div>
            <div style={{ color: colors.textDim, fontSize: 9 }}>
              {v.unit || ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
