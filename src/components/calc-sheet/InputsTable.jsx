import React from 'react';
import { colors, MONO } from '../shared/theme';

const styles = {
  container: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 16,
  },
  title: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.text,
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.border}`,
    background: colors.bg,
    letterSpacing: 0.5,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontFamily: MONO,
    fontSize: 12,
  },
  th: {
    textAlign: 'left',
    padding: '8px 12px',
    borderBottom: `1px solid ${colors.border}`,
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: 'uppercase',
    background: colors.bg,
  },
  td: {
    padding: '6px 12px',
    borderBottom: `1px solid ${colors.border}`,
    color: colors.text,
    verticalAlign: 'middle',
  },
  symbol: {
    color: colors.info,
    fontWeight: 600,
  },
  value: {
    color: colors.eq,
    fontWeight: 500,
    textAlign: 'right',
  },
  unit: {
    color: colors.textMuted,
    fontSize: 11,
  },
  description: {
    color: colors.textMuted,
    fontSize: 11,
    maxWidth: 200,
  },
  source: {
    color: colors.textDim,
    fontSize: 10,
    fontStyle: 'italic',
  },
  rowEven: {
    background: colors.surface,
  },
  rowOdd: {
    background: colors.bg,
  },
};

export default function InputsTable({ inputs }) {
  if (!inputs || inputs.length === 0) return null;

  return (
    <div style={styles.container}>
      <div style={styles.title}>Input Parameters</div>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Symbol</th>
            <th style={{ ...styles.th, textAlign: 'right' }}>Value</th>
            <th style={styles.th}>Unit</th>
            <th style={styles.th}>Description</th>
            <th style={styles.th}>Source</th>
          </tr>
        </thead>
        <tbody>
          {inputs.map((input, i) => {
            const formatted = Number.isInteger(input.value)
              ? input.value.toString()
              : input.value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');

            return (
              <tr key={input.symbol} style={i % 2 === 0 ? styles.rowEven : styles.rowOdd}>
                <td style={{ ...styles.td, ...styles.symbol }}>{input.symbol}</td>
                <td style={{ ...styles.td, ...styles.value }}>{formatted}</td>
                <td style={{ ...styles.td, ...styles.unit }}>{input.unit}</td>
                <td style={{ ...styles.td, ...styles.description }}>{input.description}</td>
                <td style={{ ...styles.td, ...styles.source }}>{input.source}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
