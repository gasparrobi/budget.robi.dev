import { useMemo, useState } from 'react';
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ChartPieIcon,
  ChevronRightIcon,
  FlagIcon,
} from '@heroicons/react/24/outline';
import { DATA } from '../../lib/colors';
import { formatMonth, formatPercent } from '../../lib/format';
import {
  fullMonths,
  groupExpenses,
  limitProgress,
  monthBefore,
  monthOf,
  monthly,
  previousMonth,
  totals,
} from '../../lib/stats';
import useRankMotion from '../../hooks/useRankMotion';
import Amount, { BigAmount } from './Amount';
import { SAME_DAYS, monthlyChart } from './charts';
import { BalanceCard, SpendingCard, Tile } from './cards';
import Delta from './Delta';
import { monthlyCost, recurringNote } from './Recurring';
import LimitLine from './LimitLine';
import TimeChart from './TimeChart';
import { Button, Empty, Panel, inputClass } from './ui';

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

export default function Overview({
  transactions,
  months,
  period,
  limits,
  goals,
  colorOf,
  recurring,
  forecast,
  unfinished,
  transfers,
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
  const partnerList = useRankMotion(partners);
  const allLimits = useMemo(
    () => (limitMonth ? limitProgress(transactions, limits, limitMonth, forecast) : []),
    [transactions, limits, limitMonth, forecast]
  );
  const limitItems = useMemo(
    () =>
      [...allLimits].sort((a, b) => b.spent / b.limit - a.spent / a.limit).slice(0, 4),
    [allLimits]
  );
  const limitList = useRankMotion(limitItems);

  const chart = useMemo(() => {
    if (!isMonth) {
      return monthlyChart(
        monthly(transactions, months),
        unfinished && {
          month: unfinished.month,
          before: totals(monthBefore(transactions, unfinished.month, unfinished)).expense,
        }
      );
    }
    const current = dailyRunning(
      transactions,
      period,
      period === months[months.length - 1]
    );
    const before = previousMonth(period);
    const earlier = months.includes(before)
      ? dailyRunning(transactions, before, false)
      : null;
    const sameDay = (index) => earlier[Math.min(index, earlier.length - 1)];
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
          color: DATA,
          values: current,
        },
        ...(earlier
          ? [
              {
                id: 'past',
                name: formatMonth(before),
                kind: 'line',
                color: '#747982',
                values: current.map((_, index) => sameDay(index)),
              },
            ]
          : []),
      ],
      compare:
        earlier &&
        ((index) => ({
          now: current[index],
          before: sameDay(index),
          text: 'az előző hónap azonos napjához képest',
        })),
    };
  }, [isMonth, transactions, months, period, unfinished]);

  const past = isMonth ? totals(monthBefore(transactions, period, unfinished)) : null;
  const savings = goals.reduce((sum, goal) => sum + goal.saved, 0);
  const target = goals.reduce((sum, goal) => sum + goal.target, 0);
  const over = allLimits.filter((item) => item.status === 'over').length;
  const risk = allLimits.filter((item) => item.status === 'risk').length;
  const full = fullMonths(transactions, months, unfinished);
  const fullSums = totals(full.transactions);
  const average = (field) =>
    full.count > 0 &&
    months.length > 1 && (
      <>
        Havi átlag: <Amount value={fullSums[field] / full.count} />
      </>
    );

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <BalanceCard sums={sums} className="xl:col-span-5" />
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:col-span-7">
        <Tile
          icon={ArrowDownLeftIcon}
          color="#0b7a4b"
          label="Bevétel"
          value={sums.income}
          note={
            past ? (
              <Delta now={sums.income} before={past.income} goodWhenUp />
            ) : (
              average('income')
            )
          }
        />
        <Tile
          icon={ArrowUpRightIcon}
          color="#c22f5e"
          label="Kiadás"
          value={sums.expense}
          note={
            past ? <Delta now={sums.expense} before={past.expense} /> : average('expense')
          }
        />
        <Tile
          icon={FlagIcon}
          color="#8a4bd0"
          label="Félretéve"
          value={savings}
          note={
            target ? `A céljaid ${formatPercent(savings / target)}-a` : 'Még nincs célod'
          }
        />
        <Tile
          icon={ChartPieIcon}
          color="#3f6fd8"
          label="Maradt a keretekből"
          value={allLimits.reduce((sum, item) => sum + Math.max(item.left, 0), 0)}
          note={
            !allLimits.length
              ? 'Még nincs kereted'
              : over
              ? `${over} keret felett vagy`
              : risk
              ? `${risk} keretet várhatóan túllépsz`
              : formatMonth(limitMonth)
          }
        />
      </dl>

      {transfers.length > 0 && (
        <section className="glass flex flex-wrap items-center gap-x-8 gap-y-1 rounded-panel py-3 pl-5 pr-3 sm:pl-6 xl:col-span-12">
          <p className="min-w-0 flex-1 basis-60 text-[15px]">
            <strong className="font-medium">Átvezetésnek tűnik:</strong>{' '}
            <Amount value={transfers.reduce((sum, group) => sum + group.amount, 0)} />.
            Lehet, hogy torzítja az összegeket.
          </p>
          <Button onClick={() => onOpen('atvezetesek')}>Átnézem</Button>
        </section>
      )}

      {recurring.length > 0 && (
        <section className="glass flex flex-wrap items-center gap-x-8 gap-y-2 rounded-panel p-5 sm:px-6 xl:col-span-12">
          <h2 className="text-lg font-light text-muted">Ismétlődő fizetések</h2>
          <p className="text-[21px] font-light tracking-[-0.01em] sm:text-[26px]">
            <BigAmount value={monthlyCost(recurring)} />
            <span className="text-base tracking-normal text-muted"> egy hónapra</span>
          </p>
          <p className="text-sm text-muted">{recurringNote(recurring)}</p>
          <Button
            variant="quiet"
            className="-mr-4 ml-auto"
            onClick={() => onOpen('ismetlodo')}
          >
            Megnézem
            <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
          </Button>
        </section>
      )}

      <SpendingCard
        groups={categories}
        colorOf={colorOf}
        total={sums.expense}
        note={
          past ? (
            <Delta
              now={sums.expense}
              before={past.expense}
              text={unfinished?.month === period ? SAME_DAYS : 'az előző hónaphoz képest'}
            />
          ) : (
            'Teljes időszak'
          )
        }
        className="xl:col-span-7"
      />

      <Panel
        title="Havi keretek"
        className="xl:col-span-5"
        action={
          <Button variant="quiet" className="-mr-4" onClick={() => onOpen('keretek')}>
            Szerkesztés
            <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
          </Button>
        }
      >
        {limitItems.length ? (
          <div ref={limitList} className="space-y-6">
            {limitItems.map((item) => (
              <div key={item.category} data-rank={item.category} className="relative">
                <LimitLine item={item} color={colorOf(item.category)} />
              </div>
            ))}
          </div>
        ) : (
          <Empty>
            Még nincs havi kereted. Állíts be egyet egy kategóriára, és itt látod majd,
            mennyi maradt belőle.
          </Empty>
        )}
      </Panel>

      <Panel className="xl:col-span-7">
        <TimeChart {...chart} />
      </Panel>

      <Panel
        title="Partnerek"
        className="xl:col-span-5"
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
          <ul ref={partnerList} className="space-y-3.5">
            {partners.map((partner) => (
              <li
                key={partner.name}
                data-rank={partner.name}
                className="relative flex items-center gap-3"
              >
                <span className="disc text-lg font-light" aria-hidden="true">
                  {partner.name.slice(0, 1).toLocaleUpperCase('hu')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate" title={partner.name}>
                    {partner.name}
                  </span>
                  <span className="text-sm text-muted">{partner.count} tranzakció</span>
                </span>
                <Amount value={partner.amount} className="shrink-0 tabular-nums" />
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
