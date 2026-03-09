import { MONO, colors } from '../shared/theme.ts';

export default function Header({ workflow }) {
  return (
    <div
      style={{
        borderBottom: `1px solid ${colors.border}`,
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        fontFamily: MONO,
      }}
    >
      <div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 2,
            color: colors.eq,
          }}
        >
          {workflow.title.toUpperCase()}
        </div>
        <div style={{ fontSize: 10, color: colors.textDim, marginTop: 4 }}>
          {workflow.standard} {workflow.chapter}
        </div>
      </div>
      <div style={{ fontSize: 9, color: colors.textDim, textAlign: 'right' }}>
        <div>{workflow.standard}</div>
        <div>v{workflow.version}</div>
      </div>
    </div>
  );
}
