import Latex from '../shared/Latex.jsx';
import { MONO, colors } from '../shared/theme.ts';

const regimeColors = {
  YIELDING: { color: colors.yield, bg: '#0f2a0f' },
  'INELASTIC LTB': { color: colors.inelastic, bg: '#2a2000' },
  'ELASTIC LTB': { color: colors.elastic, bg: '#2a0f0f' },
};

export default function RegimeCards({ node }) {
  if (!node.decision) return null;

  const { branches } = node.decision;
  const equationMap = {};
  for (const eq of node.equations) {
    equationMap[eq.id] = eq;
  }

  return (
    <div style={{ display: 'flex', gap: 0, marginBottom: 16 }}>
      {branches.map((branch, i) => {
        const regime = regimeColors[branch.resultLabel] || {
          color: colors.text,
          bg: colors.surface,
        };
        const eq = equationMap[branch.equationId];

        return (
          <div
            key={branch.equationId}
            style={{
              flex: 1,
              background: regime.bg,
              border: `1px solid ${regime.color}40`,
              borderLeft: i === 0 ? `1px solid ${regime.color}40` : 'none',
              padding: '12px',
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontSize: 10,
                fontWeight: 700,
                color: regime.color,
                marginBottom: 6,
                letterSpacing: 1,
              }}
            >
              {branch.resultLabel}
            </div>
            <div
              style={{
                fontFamily: MONO,
                fontSize: 10,
                color: colors.textMuted,
                marginBottom: 8,
              }}
            >
              {branch.conditionLabel}
            </div>
            {eq && (
              <div
                style={{
                  background: '#000',
                  border: `1px solid ${regime.color}30`,
                  padding: '6px 8px',
                  fontFamily: MONO,
                  fontSize: 11,
                  color: colors.eq,
                  marginBottom: 6,
                }}
              >
                <Latex math={eq.latex} />
              </div>
            )}
            <div style={{ fontFamily: MONO, fontSize: 8, color: colors.textDim }}>
              Eq. {branch.equationId}
            </div>
          </div>
        );
      })}
    </div>
  );
}
