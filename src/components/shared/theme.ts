export const MONO = "'Berkeley Mono', 'SF Mono', 'Fira Code', 'JetBrains Mono', monospace";
export const SANS = "'Helvetica Neue', 'Arial', sans-serif";

export const colors = {
  bg: '#0a0a0a',
  surface: '#141414',
  surfaceHover: '#1a1a1a',
  border: '#2a2a2a',
  borderActive: '#444',
  text: '#e0e0e0',
  textMuted: '#888',
  textDim: '#555',
  accent: '#c8f7c5',
  accentDim: '#2a5028',
  warn: '#f7d794',
  warnDim: '#5a4a20',
  info: '#94b8f7',
  infoDim: '#203a5a',
  eq: '#fff',
  eqBg: '#111',
  yield: '#4ade80',
  inelastic: '#fbbf24',
  elastic: '#f87171',
};

export const variants = {
  default: { bg: colors.surface, border: colors.border, text: colors.text },
  active: { bg: colors.surfaceHover, border: colors.borderActive, text: colors.eq },
  yield: { bg: '#0f2a0f', border: colors.yield, text: colors.yield },
  inelastic: { bg: '#2a2000', border: colors.inelastic, text: colors.inelastic },
  elastic: { bg: '#2a0f0f', border: colors.elastic, text: colors.elastic },
  section: { bg: colors.infoDim, border: colors.info, text: colors.info },
  summary: { bg: colors.accentDim, border: colors.accent, text: colors.accent },
};
