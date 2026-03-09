import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { colors, MONO } from '../shared/theme';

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
    alignItems: 'baseline',
    gap: 10,
    marginBottom: 10,
  },
  stepNum: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textDim,
    minWidth: 28,
  },
  sectionRef: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textMuted,
    background: colors.bg,
    padding: '1px 6px',
    borderRadius: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: 600,
    color: colors.text,
    flex: 1,
  },
  equationBlock: {
    background: colors.eqBg,
    border: `1px solid ${colors.border}`,
    borderRadius: 4,
    padding: '12px 16px',
    marginBottom: 10,
    textAlign: 'center',
    overflowX: 'auto',
  },
  substituted: {
    fontFamily: MONO,
    fontSize: 12,
    color: colors.textMuted,
    padding: '6px 0',
    marginBottom: 6,
    letterSpacing: 0.3,
    overflowX: 'auto',
    whiteSpace: 'nowrap',
  },
  result: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 8,
    paddingTop: 8,
    borderTop: `1px solid ${colors.border}`,
  },
  resultLabel: {
    fontFamily: MONO,
    fontSize: 13,
    fontWeight: 700,
    color: colors.accent,
  },
  resultValue: {
    fontFamily: MONO,
    fontSize: 13,
    fontWeight: 700,
    color: colors.accent,
  },
  resultUnit: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.textMuted,
  },
};

export default function StepRow({ step }) {
  const equationHtml = useMemo(() => {
    try {
      return katex.renderToString(step.equationLatex, {
        throwOnError: false,
        displayMode: true,
      });
    } catch {
      return `<span style="color:${colors.elastic}">${step.equationPlain}</span>`;
    }
  }, [step.equationLatex, step.equationPlain]);

  const formatted = step.result.value != null
    ? (Number.isInteger(step.result.value)
        ? step.result.value.toString()
        : step.result.value.toFixed(4).replace(/0+$/, '').replace(/\.$/, ''))
    : '---';

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.stepNum}>#{step.stepNumber + 1}</span>
        <span style={styles.sectionRef}>{step.sectionRef}</span>
        <span style={styles.title}>{step.title}</span>
        <span style={{ ...styles.sectionRef, color: colors.textDim }}>{step.equationId}</span>
      </div>

      <div
        style={styles.equationBlock}
        dangerouslySetInnerHTML={{ __html: equationHtml }}
      />

      <div style={styles.substituted}>
        {step.substituted}
      </div>

      <div style={styles.result}>
        <span style={styles.resultLabel}>{step.result.symbol}</span>
        <span style={styles.resultValue}>= {formatted}</span>
        {step.result.unit && (
          <span style={styles.resultUnit}>{step.result.unit}</span>
        )}
      </div>

      {step.intermediates && step.intermediates.length > 0 && (
        <div style={{ marginTop: 8, paddingTop: 6, borderTop: `1px solid ${colors.border}` }}>
          {step.intermediates.map((inter, i) => (
            <div key={i} style={{ fontFamily: MONO, fontSize: 11, color: colors.textMuted }}>
              {inter.symbol} = {inter.value.toFixed(4)} {inter.unit}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
