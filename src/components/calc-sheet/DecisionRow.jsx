import React from 'react';
import { colors, MONO } from '../shared/theme';

const regimeColors = {
  YIELDING: { bg: '#0f2a0f', border: colors.yield, text: colors.yield },
  'INELASTIC LTB': { bg: '#2a2000', border: colors.inelastic, text: colors.inelastic },
  'ELASTIC LTB': { bg: '#2a0f0f', border: colors.elastic, text: colors.elastic },
  'NO LOCAL REDUCTION': { bg: '#0f2a0f', border: colors.yield, text: colors.yield },
  'LOCAL REDUCTION APPLIES': { bg: '#2a2000', border: colors.inelastic, text: colors.inelastic },
  'NO DISTORTIONAL REDUCTION': { bg: '#0f2a0f', border: colors.yield, text: colors.yield },
  'DISTORTIONAL REDUCTION APPLIES': { bg: '#2a2000', border: colors.inelastic, text: colors.inelastic },
};

const fallbackRegime = { bg: colors.surface, border: colors.border, text: colors.text };

const styles = {
  card: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    padding: '16px 20px',
    marginBottom: 12,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  badge: {
    fontFamily: MONO,
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    padding: '3px 8px',
    borderRadius: 3,
    background: colors.infoDim,
    color: colors.info,
  },
  stepNum: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textDim,
  },
  sectionRef: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textMuted,
    background: colors.bg,
    padding: '1px 6px',
    borderRadius: 3,
  },
  paramLabel: {
    fontSize: 13,
    color: colors.text,
    fontWeight: 500,
  },
  branchRow: (isSelected) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '8px 12px',
    borderRadius: 4,
    marginBottom: 4,
    background: isSelected ? undefined : colors.bg,
    border: isSelected ? undefined : `1px solid ${colors.border}`,
    opacity: isSelected ? 1 : 0.5,
  }),
  indicator: (satisfied) => ({
    fontSize: 16,
    minWidth: 20,
    textAlign: 'center',
    color: satisfied ? colors.yield : colors.elastic,
  }),
  conditionLabel: {
    fontFamily: MONO,
    fontSize: 12,
    color: colors.text,
    flex: 1,
  },
  conditionSub: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textMuted,
  },
  reasoning: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 10,
    padding: '8px 12px',
    background: colors.bg,
    borderRadius: 4,
    borderLeft: `3px solid ${colors.info}`,
  },
  selectedTag: {
    fontFamily: MONO,
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: 1,
    padding: '2px 6px',
    borderRadius: 3,
  },
};

export default function DecisionRow({ decision }) {
  const regime = regimeColors[decision.selectedBranch] || fallbackRegime;

  return (
    <div style={{ ...styles.card, borderLeft: `3px solid ${regime.border}` }}>
      <div style={styles.header}>
        <span style={styles.stepNum}>#{decision.stepNumber + 1}</span>
        <span style={styles.sectionRef}>{decision.sectionRef}</span>
        <span style={styles.badge}>DECISION</span>
        <span style={styles.paramLabel}>
          {decision.parameter} = {decision.parameterValue.toFixed(2)}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {decision.branches.map((branch, i) => {
          const isSelected = branch.satisfied && branch.conditionLabel ===
            decision.branches.find((b, idx) => {
              // The selected branch is the first satisfied one
              return b.satisfied && decision.branches.slice(0, idx).every(b2 => !b2.satisfied || idx === 0);
            })?.conditionLabel;

          // Simpler: selected = the branch whose conditionLabel matches the first satisfied
          const firstSatisfied = decision.branches.find(b => b.satisfied);
          const selected = branch === firstSatisfied;

          const branchRegime = selected ? regime : fallbackRegime;

          return (
            <div
              key={i}
              style={{
                ...styles.branchRow(selected),
                ...(selected ? {
                  background: branchRegime.bg,
                  border: `1px solid ${branchRegime.border}`,
                } : {}),
              }}
            >
              <span style={styles.indicator(branch.satisfied)}>
                {branch.satisfied ? '\u2713' : '\u2717'}
              </span>
              <span style={{
                ...styles.conditionLabel,
                color: selected ? branchRegime.text : colors.textMuted,
                fontWeight: selected ? 600 : 400,
              }}>
                {branch.conditionLabel}
              </span>
              <span style={styles.conditionSub}>
                {branch.conditionSubstituted}
              </span>
              {selected && (
                <span style={{
                  ...styles.selectedTag,
                  background: branchRegime.bg,
                  color: branchRegime.text,
                  border: `1px solid ${branchRegime.border}`,
                }}>
                  {decision.selectedBranch}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div style={styles.reasoning}>
        {decision.reasoning}
      </div>
    </div>
  );
}
