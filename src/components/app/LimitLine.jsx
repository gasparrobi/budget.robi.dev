import clsx from 'clsx';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/20/solid';
import { formatPercent } from '../../lib/format';
import Amount from './Amount';

const STATION = 80; // The limit sits at 80% of the width; the rest shows overspending.

const STATUS = {
  ok: { text: 'Kereten belül', icon: CheckCircleIcon, className: 'text-ok' },
  near: {
    text: 'Közel a kerethez',
    icon: ExclamationTriangleIcon,
    className: 'text-warn',
  },
  over: { text: 'Keret felett', icon: ExclamationCircleIcon, className: 'text-danger' },
};

// The landing page's route line at work: spending travels towards its limit station.
export default function LimitLine({ item, color, children }) {
  const ratio = item.limit ? item.spent / item.limit : 0;
  const end = Math.min(ratio * STATION, 100);
  const { text, icon: Icon, className } = STATUS[item.status];
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-semibold">{item.category}</h3>
        <span
          className={clsx('flex items-center gap-1 text-sm font-semibold', className)}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {text}
        </span>
      </div>
      <div className="relative my-3 h-5" aria-hidden="true">
        <span className="absolute inset-x-0 top-1.5 h-2 rounded-full bg-track" />
        <span
          className="absolute left-0 top-1.5 h-2 rounded-full transition-[width] duration-200"
          style={{ width: `${Math.min(end, STATION)}%`, background: color }}
        />
        {end > STATION && (
          <span
            className="absolute top-0 h-5 rounded-r-full border-2 border-danger"
            style={{
              left: `${STATION}%`,
              width: `max(${end - STATION}%, 18px)`,
              background:
                'repeating-linear-gradient(120deg, #b3161b 0 5px, #fff 5px 8px)',
            }}
          />
        )}
        <span
          className="absolute top-0 h-5 w-5 -translate-x-1/2 rounded-full border-[3px] border-ink bg-white"
          style={{ left: `${STATION}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm">
        <p className="tabular-nums">
          <Amount value={item.spent} className="font-semibold" />
          <span className="text-muted">
            {' / '}
            <Amount value={item.limit} /> ({formatPercent(ratio)})
          </span>
        </p>
        <p className="tabular-nums text-muted">
          {item.left >= 0 ? 'Maradt: ' : 'Túllépés: '}
          <Amount value={Math.abs(item.left)} />
        </p>
      </div>
      {children}
    </div>
  );
}
