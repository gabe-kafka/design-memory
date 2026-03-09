import { MONO, colors } from '../shared/theme.ts';

export default function SectionRef({ section }) {
  return (
    <span
      style={{
        color: colors.info,
        fontSize: 10,
        fontFamily: MONO,
        background: colors.infoDim,
        padding: '1px 6px',
        borderRadius: 2,
        border: `1px solid ${colors.info}30`,
      }}
    >
      §{section}
    </span>
  );
}
