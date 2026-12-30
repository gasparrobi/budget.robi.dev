import clsx from 'clsx';
import { formatPercent } from '../../lib/format';

// A change against an earlier period. Spending more is not good news, so the caller says
// which direction is.
export default function Delta({ now, before, goodWhenUp = false, text }) {
  if (!before || now === before) return null;
  const change = now / before - 1;
  const up = change > 0;
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted">
      <span
        className={clsx(
          'inline-flex items-center gap-1',
          up === goodWhenUp ? 'text-ok' : 'text-danger'
        )}
      >
        <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
          <path
            d={up ? 'M2 10 10 2M4 2h6v6' : 'M2 2l8 8M10 4v6H4'}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </svg>
        <span className="sr-only">{up ? 'több' : 'kevesebb'}</span>
        {formatPercent(Math.abs(change))}
      </span>
      {text}
    </span>
  );
}
