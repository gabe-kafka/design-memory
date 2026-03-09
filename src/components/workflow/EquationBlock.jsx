import Latex from '../shared/Latex.jsx';
import { MONO, colors } from '../shared/theme.ts';

export default function EquationBlock({ equation, label }) {
  const displayLabel = label || equation.label;

  return (
    <div style={{ marginBottom: 8 }}>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 9,
          color: colors.textDim,
          marginBottom: 3,
          letterSpacing: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <span>{displayLabel ? displayLabel.toUpperCase() : ''}</span>
        <span style={{ color: colors.textDim, fontSize: 8 }}>
          Eq. {equation.id}
        </span>
      </div>
      <div
        style={{
          background: colors.eqBg,
          border: `1px solid ${colors.border}`,
          padding: '8px 12px',
          fontFamily: MONO,
          fontSize: 12,
          color: colors.eq,
          lineHeight: 1.8,
        }}
      >
        <Latex math={equation.latex} block />
      </div>
    </div>
  );
}
