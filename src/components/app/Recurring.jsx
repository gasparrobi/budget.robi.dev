import clsx from 'clsx';
import {
  ArrowTrendingDownIcon,
  ArrowTrendingUpIcon,
  SparklesIcon,
} from '@heroicons/react/20/solid';
import { formatDate, formatMonth, formatPercent } from '../../lib/format';
import { monthOf } from '../../lib/stats';
import Amount, { BigAmount } from './Amount';
import CategoryIcon from './CategoryIcon';
import { Button, Empty, Panel } from './ui';

const RHYTHM = {
  week: 'Hetente',
  month: 'Havonta',
  quarter: 'Negyedévente',
  year: 'Évente',
};

export const monthlyCost = (items) => items.reduce((sum, item) => sum + item.perMonth, 0);
const dearer = (items) =>
  items.filter((item) => item.change && item.amount > item.change.from);

export const recurringNote = (items) =>
  [
    `${items.length} fizetés`,
    dearer(items).length && `${dearer(items).length} drágult`,
    items.some((item) => item.isNew) && `${items.filter((item) => item.isNew).length} új`,
  ]
    .filter(Boolean)
    .join(', ');

function Change({ item }) {
  if (item.isNew) {
    return (
      <span className="inline-flex items-center gap-1 text-warn">
        <SparklesIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        Új, {formatMonth(monthOf({ date: item.first }))} óta
      </span>
    );
  }
  if (!item.change) return null;
  const up = item.amount > item.change.from;
  const Icon = up ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
  return (
    <span
      className={clsx('inline-flex items-center gap-1', up ? 'text-danger' : 'text-ok')}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {formatPercent(Math.abs(item.amount / item.change.from - 1))}{' '}
      {up ? 'drágulás' : 'csökkenés'}, {formatMonth(monthOf({ date: item.change.since }))}{' '}
      óta
    </span>
  );
}

function Row({ item, colorOf, children }) {
  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <CategoryIcon name={item.category} color={colorOf(item.category)} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate" title={item.partner}>
            {item.partner}
          </h3>
          <p className="flex flex-wrap gap-x-3 text-sm text-muted">
            <span>
              {item.stopped
                ? `Utoljára: ${formatDate(item.payments[0].date)}`
                : `${RHYTHM[item.rhythm]}, legközelebb ${formatDate(item.next)} körül`}
            </span>
            {!item.stopped && <Change item={item} />}
          </p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block whitespace-nowrap text-xl font-light leading-snug">
            {!item.fixed && <span className="text-soft">~ </span>}
            <BigAmount value={item.amount} />
          </span>
          {item.rhythm !== 'month' && !item.stopped && (
            <span className="text-sm text-muted">
              <Amount value={item.perMonth} /> / hó
            </span>
          )}
        </p>
      </div>
      <div className="ml-11 flex flex-wrap items-start justify-between gap-x-4 pl-3">
        <details className="min-w-0 text-sm">
          <summary
            aria-label={`${item.payments.length} korábbi fizetés: ${item.partner}`}
            className="w-max cursor-pointer rounded py-3 text-muted hover:text-ink"
          >
            {item.payments.length} korábbi fizetés
          </summary>
          <ul className="mb-2 max-h-64 w-48 max-w-full overflow-auto min-[400px]:w-60 tabular-nums">
            {item.payments.map((tx) => (
              <li key={tx.id} className="flex justify-between gap-6 py-1">
                <span className="text-muted">{formatDate(tx.date)}</span>
                <Amount value={tx.amount} />
              </li>
            ))}
          </ul>
        </details>
        {children}
      </div>
    </li>
  );
}

// Everything here is read from the statements, so the texts speak about their last day.
export default function Recurring({ active, stopped, hidden, until, colorOf, onIgnore }) {
  const total = monthlyCost(active);
  const row = (item) => (
    <Row key={item.key} item={item} colorOf={colorOf}>
      <Button
        variant="quiet"
        className="-mr-3 !px-3"
        aria-label={`Elrejtés: ${item.partner}`}
        onClick={() => onIgnore(item.key, true)}
      >
        Elrejtés
      </Button>
    </Row>
  );

  return (
    <div className="grid items-start gap-4 xl:grid-cols-3">
      <section className="dawn rounded-panel p-5 sm:p-6 xl:sticky xl:top-5">
        <h2 className="text-lg font-light text-muted">Egy hónapra</h2>
        <p className="mt-1 text-[42px] font-light leading-none tracking-[-0.03em] sm:text-[52px]">
          <BigAmount value={total} />
        </p>
        <p className="mt-3">
          Egy évre: <Amount value={total * 12} />
        </p>
        <p className="mt-10 text-sm text-muted">
          {active.length > 0 && `${recurringNote(active)}. `}
          {until && `A feltöltött adatok alapján, ${formatDate(until)} szerint.`}
        </p>
      </section>

      <div className="space-y-4 xl:col-span-2">
        <Panel title="Rendszeres fizetések">
          {active.length ? (
            <ul className="-my-3 divide-y divide-line">{active.map(row)}</ul>
          ) : (
            <Empty>
              Még nem találtunk rendszeres fizetést. Legalább három egymást követő hónap
              kivonata kell hozzá.
            </Empty>
          )}
        </Panel>
        {stopped.length > 0 && (
          <Panel title="Úgy tűnik, megszűnt">
            <ul className="-my-3 divide-y divide-line">{stopped.map(row)}</ul>
          </Panel>
        )}
        {hidden.length > 0 && (
          <Panel title="Elrejtett fizetések">
            <ul className="divide-y divide-line">
              {hidden.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-3 py-1"
                >
                  <span className="truncate">{item.partner}</span>
                  <Button
                    variant="quiet"
                    className="-mr-3 !px-3"
                    aria-label={`Visszavétel: ${item.partner}`}
                    onClick={() => onIgnore(item.key, false)}
                  >
                    Visszavétel
                  </Button>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </div>
  );
}
