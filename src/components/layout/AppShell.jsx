import { MONO, colors } from '../shared/theme.ts';

export default function AppShell({ children }) {
  return (
    <div
      style={{
        background: colors.bg,
        minHeight: '100vh',
        color: colors.text,
        fontFamily: MONO,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {children}
    </div>
  );
}
