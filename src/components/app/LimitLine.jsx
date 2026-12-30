import clsx from 'clsx';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowTrendingUpIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/20/solid';
import useTravel from '../../hooks/useTravel';
import { formatPercent } from '../../lib/format';
import Amount, { BigAmount } from './Amount';
import Bar from './Bar';
import { rounded } from './Forecast';
import CategoryIcon from './CategoryIcon';

const STATION = 80; // The limit sits at 80% of the width; the rest shows overspending.

const STATUS = {
  ok: { text: 'Kereten belül', icon: CheckCircleIcon, className: 'text-ok' },
  near: {
    text: 'Közel a kerethez',
    icon: ExclamationTriangleIcon,
    className: 'text-warn',
  },
  risk: {
    text: 'Várhatóan túlléped',
    icon: ArrowTrendingUpIcon,
    className: 'text-warn',
  },
  over: { text: 'Keret felett', icon: ExclamationCircleIcon, className: 'text-danger' },
};

// Spending travels towards its limit, which is the dark mark.
export default function LimitLine({ item, color, children }) {
  const ratio = item.limit ? item.spent / item.limit : 0;
  const end = Math.min(ratio * STATION, 100);
  const over = end > STATION;
  const uncovered = over ? 'inset(0px 0% 0px 0px)' : 'inset(0px 100% 0px 0px)';
  // The bar reaches the station first, then the overspend runs past it.
  const overspend = useTravel('clipPath', uncovered, {
    duration: over ? 200 : 100,
    delay: over ? 280 : 0,
    arrival: { from: 'inset(0px 100% 0px 0px)', duration: 400, delay: 550 },
  });
  // Where the month will end, as a pale continuation of the bar.
  const expected =
    item.expected > item.spent && item.limit
      ? Math.min((item.expected / item.limit) * STATION, 100)
      : 0;
  const { text, icon: Icon, className } = STATUS[item.status];
  return (
    <div>
      <div className="flex items-center gap-3">
        <CategoryIcon name={item.category} color={color} />
        <div className="min-w-0">
          <h3 className="truncate leading-snug">{item.category}</h3>
          <span className={clsx('flex items-center gap-1 text-sm', className)}>
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {text}
          </span>
        </div>
        <p className="ml-auto text-right">
          <BigAmount
            value={Math.abs(item.left)}
            className="block whitespace-nowrap text-xl font-light leading-snug"
          />
          <span className="text-sm text-muted">
            {item.left >= 0 ? 'maradt' : 'túllépés'}
          </span>
        </p>
      </div>
      <div className="relative my-3 h-4" aria-hidden="true">
        <span className="absolute inset-x-0 top-1 h-2 rounded-full bg-track" />
        {expected > 0 && (
          <span
            className="absolute left-0 top-1 h-2 rounded-full opacity-30"
            style={{ width: `${expected}%`, background: color }}
          />
        )}
        <span className="absolute left-0 top-1" style={{ width: `${STATION}%` }}>
          <Bar value={ratio} color={color} className="h-2" />
        </span>
        <span
          ref={overspend}
          className="absolute top-1 h-2 rounded-r-full bg-danger"
          style={{
            left: `${STATION}%`,
            width: `max(${end - STATION}%, 12px)`,
            clipPath: uncovered,
          }}
        />
        <span
          className="absolute top-0 h-4 w-0.5 -translate-x-1/2 rounded bg-ink"
          style={{ left: `${STATION}%` }}
        />
      </div>
      <p className="text-sm tabular-nums text-muted">
        <Amount value={item.spent} className="text-ink" /> / <Amount value={item.limit} />{' '}
        ({formatPercent(ratio)})
      </p>
      {expected > 0 && (
        <p className="text-sm tabular-nums text-muted">
          Hó végére ~ <Amount value={rounded(item.expected)} />
        </p>
      )}
      {children}
    </div>
  );
}
