import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export default function Latex({ math, block = false, style }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        throwOnError: false,
        displayMode: block,
      });
    } catch {
      return `<span style="color:#f87171">${math}</span>`;
    }
  }, [math, block]);

  return (
    <span
      style={{ display: block ? 'block' : 'inline', ...style }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
