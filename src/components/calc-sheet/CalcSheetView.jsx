import React from 'react';
import { colors, MONO, SANS } from '../shared/theme';
import StepRow from './StepRow';
import DecisionRow from './DecisionRow';
import InputsTable from './InputsTable';
import ResultsSummary from './ResultsSummary';

const styles = {
  container: {
    fontFamily: SANS,
    color: colors.text,
    maxWidth: 800,
    margin: '0 auto',
  },
  header: {
    borderBottom: `2px solid ${colors.accent}`,
    paddingBottom: 16,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: colors.eq,
    marginBottom: 4,
  },
  headerStandard: {
    fontFamily: MONO,
    fontSize: 12,
    color: colors.accent,
    marginBottom: 2,
  },
  headerTimestamp: {
    fontFamily: MONO,
    fontSize: 10,
    color: colors.textDim,
  },
  projectInfo: {
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    padding: 16,
    marginBottom: 20,
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px 24px',
  },
  projectLabel: {
    fontFamily: MONO,
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  projectValue: {
    fontFamily: SANS,
    fontSize: 13,
    color: colors.text,
    fontWeight: 500,
  },
  sectionTitle: {
    fontFamily: SANS,
    fontSize: 14,
    fontWeight: 600,
    color: colors.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 24,
    marginBottom: 12,
    paddingBottom: 6,
    borderBottom: `1px solid ${colors.border}`,
  },
  footer: {
    marginTop: 24,
    paddingTop: 12,
    borderTop: `1px solid ${colors.border}`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontFamily: MONO,
    fontSize: 10,
    color: colors.textDim,
  },
};

function ProjectInfoBlock({ info }) {
  if (!info) return null;

  const fields = [
    { label: 'Project', value: info.projectName },
    { label: 'Member', value: info.member },
    { label: 'Load Case', value: info.loadCase },
    { label: 'Engineer', value: info.engineer },
  ].filter(f => f.value);

  if (fields.length === 0) return null;

  return (
    <div style={styles.projectInfo}>
      {fields.map(f => (
        <div key={f.label}>
          <div style={styles.projectLabel}>{f.label}</div>
          <div style={styles.projectValue}>{f.value}</div>
        </div>
      ))}
    </div>
  );
}

export default function CalcSheetView({ calcSheet }) {
  if (!calcSheet) return null;

  const timestamp = new Date(calcSheet.timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerTitle}>{calcSheet.workflowTitle}</div>
        <div style={styles.headerStandard}>{calcSheet.standard}</div>
        <div style={styles.headerTimestamp}>{timestamp}</div>
      </div>

      {/* Project Info */}
      <ProjectInfoBlock info={calcSheet.projectInfo} />

      {/* Inputs Table */}
      <InputsTable inputs={calcSheet.inputs} />

      {/* Calculation Steps */}
      <div style={styles.sectionTitle}>Calculation Steps</div>
      {calcSheet.steps.map((entry, i) => {
        if (entry.type === 'decision') {
          return <DecisionRow key={`d-${i}`} decision={entry} />;
        }
        return <StepRow key={`s-${i}`} step={entry} />;
      })}

      {/* Results */}
      <div style={styles.sectionTitle}>Results</div>
      <ResultsSummary results={calcSheet.results} summary={calcSheet.summary} />

      {/* Footer */}
      <div style={styles.footer}>
        <span style={styles.footerText}>
          Calc Sheet ID: {calcSheet.id}
        </span>
        <span style={styles.footerText}>
          Generated {timestamp}
        </span>
      </div>
    </div>
  );
}
