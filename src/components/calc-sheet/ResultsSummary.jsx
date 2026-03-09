import React from 'react';
import { colors, MONO, SANS } from '../shared/theme';

const styles = {
  container: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    overflow: 'hidden',
  },
  header: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.text,
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.border}`,
    background: colors.bg,
    letterSpacing: 0.5,
  },
  body: {
    padding: 16,
  },
  limitStatesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 10,
    marginBottom: 16,
  },
  limitCard: (isGoverning) => ({
    background: isGoverning ? colors.accentDim : colors.bg,
    border: `1px solid ${isGoverning ? colors.accent : colors.border}`,
    borderRadius: 4,
    padding: '12px 14px',
    position: 'relative',
  }),
  limitLabel: (isGoverning) => ({
    fontFamily: MONO,
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: isGoverning ? colors.accent : colors.textMuted,
    marginBottom: 4,
  }),
  limitValue: (isGoverning) => ({
    fontFamily: MONO,
    fontSize: 18,
    fontWeight: 700,
    color: isGoverning ? colors.accent : colors.text,
  }),
  limitUnit: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textMuted,
    marginLeft: 4,
  },
  governingTag: {
    position: 'absolute',
    top: 6,
    right: 8,
    fontFamily: MONO,
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1,
    textTransform: 'uppercase',
    padding: '2px 6px',
    borderRadius: 3,
    background: colors.accent,
    color: colors.bg,
  },
  summaryBox: {
    background: colors.accentDim,
    border: `2px solid ${colors.accent}`,
    borderRadius: 8,
    padding: 20,
    marginTop: 16,
  },
  summaryTitle: {
    fontFamily: SANS,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.accent,
    marginBottom: 12,
  },
  summaryRow: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    padding: '6px 0',
    borderBottom: `1px solid ${colors.border}`,
  },
  summaryLabel: {
    fontFamily: MONO,
    fontSize: 13,
    color: colors.textMuted,
  },
  summaryValue: {
    fontFamily: MONO,
    fontSize: 16,
    fontWeight: 700,
    color: colors.accent,
  },
  summaryValueUnit: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textMuted,
    marginLeft: 4,
  },
  designRow: {
    display: 'flex',
    gap: 16,
    marginTop: 12,
  },
  designCard: {
    flex: 1,
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    padding: '14px 16px',
    textAlign: 'center',
  },
  designLabel: {
    fontFamily: MONO,
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 6,
  },
  designValue: {
    fontFamily: MONO,
    fontSize: 20,
    fontWeight: 700,
    color: colors.eq,
  },
  passFailSection: {
    marginTop: 16,
  },
  passFailRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 14px',
    borderRadius: 4,
    marginBottom: 6,
  },
  badge: (pass) => ({
    fontFamily: MONO,
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1,
    padding: '4px 10px',
    borderRadius: 4,
    background: pass ? colors.yield : colors.elastic,
    color: colors.bg,
  }),
  ratioText: {
    fontFamily: MONO,
    fontSize: 12,
    color: colors.textMuted,
  },
  ratioValue: (pass) => ({
    fontFamily: MONO,
    fontSize: 14,
    fontWeight: 700,
    color: pass ? colors.yield : colors.elastic,
  }),
};

function formatValue(val) {
  if (val == null || !isFinite(val)) return '---';
  return Number.isInteger(val) ? val.toString() : val.toFixed(2);
}

export default function ResultsSummary({ results, summary }) {
  if (!summary) return null;

  const hasPassFail = results && results.some(r => r.passFail);

  return (
    <div style={styles.container}>
      <div style={styles.header}>Results Summary</div>
      <div style={styles.body}>
        {/* Limit state cards */}
        {results && results.length > 0 && (
          <div style={styles.limitStatesGrid}>
            {results.map((r) => {
              const isGoverning = r.governingLimitState.includes(r.symbol) ||
                summary.governingLimitState.includes(r.symbol);
              return (
                <div key={r.symbol} style={styles.limitCard(isGoverning)}>
                  {isGoverning && <span style={styles.governingTag}>GOVERNS</span>}
                  <div style={styles.limitLabel(isGoverning)}>{r.symbol}</div>
                  <div>
                    <span style={styles.limitValue(isGoverning)}>{formatValue(r.value)}</span>
                    <span style={styles.limitUnit}>{r.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Summary box */}
        <div style={styles.summaryBox}>
          <div style={styles.summaryTitle}>Design Capacity</div>

          <div style={styles.summaryRow}>
            <span style={styles.summaryLabel}>Governing Limit State</span>
            <span style={{ ...styles.summaryValue, fontSize: 13 }}>
              {summary.governingLimitState}
            </span>
          </div>

          <div style={styles.summaryRow}>
            <span style={styles.summaryLabel}>Mn (Nominal)</span>
            <span>
              <span style={styles.summaryValue}>{formatValue(summary.governingCapacity)}</span>
              <span style={styles.summaryValueUnit}>{summary.unit}</span>
            </span>
          </div>

          {/* LRFD and ASD cards */}
          <div style={styles.designRow}>
            <div style={styles.designCard}>
              <div style={styles.designLabel}>LRFD</div>
              <div style={styles.designValue}>
                {formatValue(summary.phi_b_Mn)}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textDim, marginTop: 4 }}>
                {'\u03C6'}bMn ({summary.unit})
              </div>
            </div>
            <div style={styles.designCard}>
              <div style={styles.designLabel}>ASD</div>
              <div style={styles.designValue}>
                {formatValue(summary.Mn_over_Omega)}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textDim, marginTop: 4 }}>
                Mn/{'\u03A9'}b ({summary.unit})
              </div>
            </div>
          </div>
        </div>

        {/* Pass/Fail section */}
        {hasPassFail && (
          <div style={styles.passFailSection}>
            <div style={{
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 1,
              textTransform: 'uppercase',
              color: colors.textMuted,
              marginBottom: 8,
            }}>
              Demand / Capacity Check
            </div>
            {results.filter(r => r.passFail).map((r) => {
              const pf = r.passFail;
              return (
                <div
                  key={r.symbol}
                  style={{
                    ...styles.passFailRow,
                    background: pf.pass ? '#0f2a0f' : '#2a0f0f',
                    border: `1px solid ${pf.pass ? colors.yield : colors.elastic}`,
                  }}
                >
                  <div>
                    <span style={{ fontFamily: MONO, fontSize: 12, color: colors.text }}>
                      {r.symbol}
                    </span>
                    <span style={styles.ratioText}>
                      {' '}{pf.demandSymbol}/{r.symbol} ={' '}
                    </span>
                    <span style={styles.ratioValue(pf.pass)}>
                      {pf.ratio.toFixed(3)}
                    </span>
                  </div>
                  <span style={styles.badge(pf.pass)}>
                    {pf.pass ? 'PASS' : 'FAIL'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
