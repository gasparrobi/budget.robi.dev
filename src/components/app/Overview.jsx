import { useMemo, useState } from 'react';
import { formatMonth, formatPercent } from '../../lib/format';
import { groupExpenses, limitProgress, monthOf, monthly, totals } from '../../lib/stats';
import useRankMotion from '../../hooks/useRankMotion';
import Amount from './Amount';
import { monthlyChart } from './charts';
import CategoryChart from './CategoryChart';
import LimitLine from './LimitLine';
import TimeChart from './TimeChart';
import { Button, Empty, Panel, inputClass } from './ui';

const previousMonth = (month) => {
  const [year, number] = month.split('-').map(Number);
  return number === 1
    ? `${year - 1}-12`
    : `${year}-${String(number - 1).padStart(2, '0')}`;
};

// Running total of expenses for each day, ending at the last day with data when asked.
const dailyRunning = (transactions, month, stopAtLast) => {
  const [year, number] = month.split('-').map(Number);
  const days = new Date(year, number, 0).getDate();
  const expenses = transactions.filter(
    (tx) => tx.direction === 'out' && monthOf(tx) === month
  );
  const last = Math.max(
    0,
    ...transactions
      .filter((tx) => monthOf(tx) === month)
      .map((tx) => Number(tx.date.slice(8)))
  );
  let running = 0;
  return Array.from({ length: days }, (_, index) => {
    running += expenses
      .filter((tx) => Number(tx.date.slice(8)) === index + 1)
      .reduce((sum, tx) => sum + tx.amount, 0);
    return stopAtLast && index + 1 > last ? null : running;
  });
};

const Stat = ({ label, value, note }) => (
  <div className="flex-1 px-5 py-4 sm:px-6">
    <dt className="text-sm text-muted">{label}</dt>
    <dd className="mt-1 text-2xl font-bold xl:text-3xl">
      <Amount value={value} />
    </dd>
    {note && <dd className="mt-1 text-sm text-muted">{note}</dd>}
  </div>
);

export default function Overview({
  transactions,
  months,
  period,
  limits,
  colorOf,
  onOpen,
}) {
  const [partnerOrder, setPartnerOrder] = useState('amount');
  const isMonth = period !== 'all';
  const limitMonth = isMonth ? period : months[months.length - 1];

  const visible = useMemo(
    () => (isMonth ? transactions.filter((tx) => monthOf(tx) === period) : transactions),
    [transactions, period, isMonth]
  );
  const sums = totals(visible);
  const categories = useMemo(() => groupExpenses(visible, 'category'), [visible]);
  const partners = useMemo(
    () =>
      groupExpenses(visible, 'partner')
        .sort((a, b) => b[partnerOrder] - a[partnerOrder])
        .slice(0, 6),
    [visible, partnerOrder]
  );
  const limitItems = useMemo(
    () =>
      limitMonth
        ? limitProgress(transactions, limits, limitMonth)
            .sort((a, b) => b.spent / b.limit - a.spent / a.limit)
            .slice(0, 4)
        : [],
    [transactions, limits, limitMonth]
  );
  const limitList = useRankMotion(limitItems);

  const chart = useMemo(() => {
    if (!isMonth) {
      return monthlyChart(monthly(transactions, months));
    }
    const current = dailyRunning(
      transactions,
      period,
      period === months[months.length - 1]
    );
    const before = previousMonth(period);
    const past = dailyRunning(transactions, before, false);
    return {
      title: 'Költés napról napra, összeadva',
      points: current.map((_, index) => ({
        id: index,
        label: `${index + 1}.`,
        title: `${formatMonth(period)} ${index + 1}.`,
      })),
      series: [
        {
          id: 'now',
          name: formatMonth(period),
          kind: 'area',
          color: '#0067c8',
          values: current,
        },
        ...(months.includes(before)
          ? [
              {
                id: 'past',
                name: formatMonth(before),
                kind: 'line',
                color: '#7b8594',
                values: current.map((_, index) => past[Math.min(index, past.length - 1)]),
              },
            ]
          : []),
      ],
    };
  }, [isMonth, transactions, months, period]);

  const saved = sums.income > 0 && sums.balance > 0 ? sums.balance / sums.income : null;

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <dl className="flex flex-col divide-y divide-line rounded-xl border border-line bg-white sm:flex-row sm:divide-x sm:divide-y-0 xl:col-span-3">
        <Stat label="Bevétel" value={sums.income} />
        <Stat
          label="Kiadás"
          value={sums.expense}
          note={
            !isMonth &&
            months.length > 1 && (
              <>
                Havi átlag: <Amount value={sums.expense / months.length} />
              </>
            )
          }
        />
        <Stat
          label="Egyenleg"
          value={sums.balance}
          note={
            saved === null
              ? sums.balance < 0 && 'Többet költöttél, mint amennyi bejött.'
              : `A bevétel ${formatPercent(saved)}-a megmaradt.`
          }
        />
      </dl>

      <Panel title={chart.title} className="xl:col-span-2">
        <TimeChart {...chart} />
      </Panel>

      <Panel
        title="Havi keretek"
        action={
          <Button variant="quiet" className="-mr-4" onClick={() => onOpen('keretek')}>
            Szerkesztés
          </Button>
        }
      >
        {limitItems.length ? (
          <>
            <p className="-mt-3 mb-5 text-sm text-muted">{formatMonth(limitMonth)}</p>
            <div ref={limitList} className="space-y-6">
              {limitItems.map((item) => (
                <div
                  key={item.category}
                  data-rank={item.category}
                  className="relative bg-white"
                >
                  <LimitLine item={item} color={colorOf(item.category)} />
                </div>
              ))}
            </div>
          </>
        ) : (
          <Empty>
            Még nincs havi kereted. Állíts be egyet egy kategóriára, és itt látod majd,
            mennyi maradt belőle.
          </Empty>
        )}
      </Panel>

      <Panel title="Kiadások kategóriánként" className="xl:col-span-2">
        <CategoryChart groups={categories} colorOf={colorOf} />
      </Panel>

      <Panel
        title="Partnerek"
        action={
          <select
            aria-label="Partnerek sorrendje"
            className={`${inputClass} !w-auto`}
            value={partnerOrder}
            onChange={(event) => setPartnerOrder(event.target.value)}
          >
            <option value="amount">Legnagyobb összeg</option>
            <option value="count">Leggyakoribb</option>
          </select>
        }
      >
        {partners.length ? (
          <ul className="divide-y divide-line">
            {partners.map((partner) => (
              <li
                key={partner.name}
                className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold" title={partner.name}>
                    {partner.name}
                  </span>
                  <span className="text-sm text-muted">{partner.count} tranzakció</span>
                </span>
                <Amount
                  value={partner.amount}
                  className="shrink-0 font-semibold tabular-nums"
                />
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Ebben az időszakban nincs kiadás.</Empty>
        )}
      </Panel>
    </div>
  );
}
