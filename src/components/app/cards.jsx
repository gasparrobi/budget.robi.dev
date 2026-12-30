import clsx from 'clsx';
import { useMemo } from 'react';
import useRankMotion from '../../hooks/useRankMotion';
import useTravel from '../../hooks/useTravel';
import { OTHER } from '../../lib/colors';
import { formatDate, formatPercent } from '../../lib/format';
import Amount, { BigAmount } from './Amount';
import Bar from './Bar';
import CategoryIcon from './CategoryIcon';
import Donut from './Donut';
import { Empty, Panel } from './ui';

// The white line marks how much of the income has been spent.
function SpentMark({ spent }) {
  const mark = useTravel('transform', `translateX(${spent * 100}%)`, {
    duration: 400,
    arrival: { from: 'translateX(0%)', duration: 900 },
  });
  return (
    <span
      ref={mark}
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-8"
      style={{ transform: `translateX(${spent * 100}%)` }}
    >
      <span className="absolute -left-px h-full w-0.5 bg-white" />
    </span>
  );
}

export function BalanceCard({ sums, className }) {
  const spent = sums.income > 0 ? Math.min(sums.expense / sums.income, 1) : null;
  return (
    <section
      className={clsx(
        'dawn relative flex min-h-[190px] flex-col overflow-hidden rounded-panel p-5 pb-9 sm:p-6 sm:pb-10',
        className
      )}
    >
      <h2 className="text-lg font-light text-muted">Egyenleg</h2>
      <p className="mt-1 text-[42px] font-light leading-none tracking-[-0.03em] sm:text-[52px]">
        <BigAmount value={sums.balance} />
      </p>
      <p className="mt-auto pt-6 text-muted">
        {sums.balance < 0
          ? 'Többet költöttél, mint amennyi bejött.'
          : spent === null
          ? 'Ebben az időszakban nem volt bevétel.'
          : `A bevétel ${formatPercent(1 - spent)}-a megmaradt.`}
      </p>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-r from-[#c79fc6] via-[#aea9cf] to-[#8dbbd2]"
      />
      {spent !== null && <SpentMark spent={spent} />}
    </section>
  );
}

export const Tile = ({ icon: Icon, color, label, value, note }) => (
  <div className="glass min-w-0 rounded-panel p-4 sm:p-5">
    <dt className="flex items-center gap-3 text-muted max-[359px]:flex-col max-[359px]:items-start max-[359px]:gap-2">
      <span className="disc" aria-hidden="true">
        <Icon className="h-5 w-5" strokeWidth={1.4} style={{ color }} />
      </span>
      <span className="min-w-0 leading-tight">{label}</span>
    </dt>
    <dd className="mt-4 whitespace-nowrap text-[21px] font-light max-[359px]:text-[18px] leading-tight tracking-[-0.01em] sm:text-[26px]">
      <BigAmount value={value} />
    </dd>
    <dd className="mt-1 min-h-[20px] text-sm text-muted">{note}</dd>
  </div>
);

// A donut with its list. Small categories fold into one part and open into a full list.
export function SpendingCard({ groups, colorOf, total, note, className, plain }) {
  const rest = useMemo(
    () => groups.filter((group) => colorOf(group.name) === OTHER),
    [groups, colorOf]
  );
  const parts = useMemo(() => {
    const own = groups.filter((group) => colorOf(group.name) !== OTHER);
    return [
      ...own.map((group) => ({ ...group, color: colorOf(group.name) })),
      ...(rest.length
        ? [
            {
              name: 'Egyéb',
              amount: rest.reduce((sum, group) => sum + group.amount, 0),
              share: rest.reduce((sum, group) => sum + group.share, 0),
              color: OTHER,
            },
          ]
        : []),
    ];
  }, [groups, colorOf, rest]);
  const list = useRankMotion(parts);
  if (!groups.length) {
    return (
      <Panel title="Kiadások" className={className}>
        <Empty>Ebben az időszakban nincs kiadás.</Empty>
      </Panel>
    );
  }
  return (
    <section
      className={clsx(
        'glass relative overflow-hidden rounded-panel p-5 sm:p-6',
        className
      )}
    >
      <h2 className="text-lg font-light text-muted">Kiadások kategóriánként</h2>
      <p className="mt-1 text-[34px] font-light leading-tight tracking-[-0.02em] sm:text-[40px]">
        <BigAmount value={total} />
      </p>
      <div className="min-h-[20px] text-sm text-muted">{note}</div>
      <div
        className={clsx('relative mt-5', !plain && 'md:flex md:items-center md:gap-8')}
      >
        <ul ref={list} className="relative z-10 space-y-3">
          {parts.map((part) => (
            <li
              key={part.name}
              data-rank={part.name}
              className="relative flex items-center gap-3"
            >
              <CategoryIcon name={part.name} color={part.color} />
              <span>
                <span className="block text-sm text-muted">
                  {part.name} ({formatPercent(part.share)})
                </span>
                <BigAmount
                  value={part.amount}
                  className="block whitespace-nowrap text-xl font-light leading-tight"
                />
              </span>
            </li>
          ))}
        </ul>
        {/* On narrow cards the ring runs off the edge, as the list carries every value. */}
        <Donut
          parts={parts}
          edgeClass={plain ? 'hidden' : 'hidden md:block'}
          className={clsx(
            'absolute left-[172px] top-1/2 w-[270px] max-w-none -translate-y-1/2',
            !plain &&
              'md:static md:mx-auto md:w-full md:max-w-[330px] md:translate-y-0 md:transform-none'
          )}
        />
      </div>
      {!plain && rest.length > 1 && (
        <details className="relative z-10 mt-5 text-sm">
          <summary className="w-max cursor-pointer rounded text-muted hover:text-ink">
            Mind a {groups.length} kategória
          </summary>
          <ul className="mt-4 space-y-3 text-base">
            {groups.map((group) => (
              <li
                key={group.name}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[150px_1fr_165px]"
              >
                <span className="truncate" title={group.name}>
                  {group.name}
                </span>
                <span
                  className="order-3 col-span-2 rounded-full bg-track sm:order-none sm:col-span-1"
                  aria-hidden="true"
                >
                  <Bar
                    value={group.amount / groups[0].amount}
                    color={colorOf(group.name)}
                    className="h-1.5"
                  />
                </span>
                <span className="flex items-baseline justify-end gap-3 tabular-nums">
                  <Amount value={group.amount} />
                  <span className="w-9 text-right text-sm text-muted">
                    {formatPercent(group.share)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

export const Recent = ({ transactions, colorOf }) => (
  <ul className="space-y-4">
    {transactions.map((tx) => (
      <li key={tx.id} className="flex items-center gap-3">
        <CategoryIcon name={tx.category} color={colorOf(tx.category)} />
        <span className="min-w-0 flex-1">
          <span className="block truncate" title={tx.partner}>
            {tx.partner}
          </span>
          <span className="text-sm text-muted">{formatDate(tx.date)}</span>
        </span>
        <span className="text-right">
          <span className="block whitespace-nowrap tabular-nums">
            {tx.direction === 'in' ? '+' : '−'}
            <Amount value={tx.amount} />
          </span>
          <span className="text-sm text-muted">{tx.category}</span>
        </span>
      </li>
    ))}
  </ul>
);
