import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  ChevronLeftIcon,
  EllipsisVerticalIcon,
} from '@heroicons/react/24/outline';
import { ArriveContext } from '../../hooks/useArrival';
import { categoryColors } from '../../lib/colors';
import { demoState } from '../../lib/demo';
import { formatMonth } from '../../lib/format';
import {
  groupExpenses,
  limitProgress,
  listMonths,
  monthOf,
  monthly,
  totals,
} from '../../lib/stats';
import Delta from '../app/Delta';
import LimitLine from '../app/LimitLine';
import TimeChart from '../app/TimeChart';
import { BalanceCard, Recent, SpendingCard, Tile } from '../app/cards';
import { monthlyChart } from '../app/charts';

// Side by side, the screens start one after the other. On phones each starts when it is
// swiped into view.
const wait = (place) => (window.innerWidth < 768 ? 100 : place * 150);

const Phone = ({ title, wait, children }) => (
  <ArriveContext.Provider value={wait}>
    <div
      inert=""
      className="screen h-[800px] w-[clamp(330px,calc(100vw-56px),372px)] shrink-0 snap-center overflow-hidden rounded-[54px] border-[3px] border-white/70 px-5 pt-7 xl:w-auto xl:min-w-0 xl:flex-1"
    >
      {title && (
        <div className="mb-5 flex items-center justify-between">
          <span className="disc">
            <ChevronLeftIcon className="h-4 w-4" />
          </span>
          <span className="text-lg">{title}</span>
          <span className="disc">
            <EllipsisVerticalIcon className="h-5 w-5" />
          </span>
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </div>
  </ArriveContext.Provider>
);

// Three phone screens made of the app's own cards and its own demo data, so nothing here
// is staged. They are a picture: the demo itself is one click away.
export default function Previews() {
  const [demo, setDemo] = useState(null);
  // The demo year depends on today, so it is made in the browser.
  useEffect(() => setDemo(demoState()), []);

  const data = useMemo(() => {
    if (!demo) return null;
    const months = listMonths(demo.transactions);
    const month = months[months.length - 1];
    const inMonth = (id) => demo.transactions.filter((tx) => monthOf(tx) === id);
    const current = inMonth(month);
    return {
      month,
      sums: totals(current),
      past: totals(inMonth(months[months.length - 2])),
      groups: groupExpenses(current, 'category'),
      recent: [...current].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4),
      chart: monthlyChart(monthly(demo.transactions, months)),
      limits: limitProgress(demo.transactions, demo.limits, month),
      colorOf: categoryColors(demo.transactions),
    };
  }, [demo]);

  return (
    <figure className="m-0">
      <div
        className="no-scrollbar relative -mx-5 flex min-h-[800px] snap-x snap-mandatory gap-5 overflow-x-auto px-5 lg:gap-8"
        tabIndex={0}
        role="img"
        aria-label="Az alkalmazás három képernyője demó adatokkal: áttekintés, kiadások és havi keretek."
      >
        {data && (
          <>
            <Phone wait={wait(1)}>
              <p className="text-[34px] leading-[1.15] tracking-[-0.02em]">
                Áttekintés
                <span className="block font-extralight text-soft">
                  {formatMonth(data.month)}
                </span>
              </p>
              <BalanceCard sums={data.sums} />
              <dl className="grid grid-cols-2 gap-3">
                <Tile
                  icon={ArrowDownLeftIcon}
                  color="#0b7a4b"
                  label="Bevétel"
                  value={data.sums.income}
                  note={
                    <Delta now={data.sums.income} before={data.past.income} goodWhenUp />
                  }
                />
                <Tile
                  icon={ArrowUpRightIcon}
                  color="#c22f5e"
                  label="Kiadás"
                  value={data.sums.expense}
                  note={<Delta now={data.sums.expense} before={data.past.expense} />}
                />
              </dl>
              <div className="glass rounded-panel p-5">
                <p className="mb-4 text-lg">Tranzakciók</p>
                <Recent transactions={data.recent} colorOf={data.colorOf} />
              </div>
            </Phone>
            <Phone title="Kiadások" wait={wait(2)}>
              <SpendingCard
                plain
                groups={data.groups}
                colorOf={data.colorOf}
                total={data.sums.expense}
                note={
                  <Delta
                    now={data.sums.expense}
                    before={data.past.expense}
                    text="az előző hónaphoz képest"
                  />
                }
              />
              <div className="glass rounded-panel p-5">
                <TimeChart {...data.chart} height={190} />
              </div>
            </Phone>
            <Phone title="Havi keretek" wait={wait(3)}>
              {data.limits.map((item) => (
                <div key={item.category} className="glass rounded-panel p-5">
                  <LimitLine item={item} color={data.colorOf(item.category)} />
                </div>
              ))}
            </Phone>
          </>
        )}
      </div>
      <figcaption className="mt-5 text-center text-sm">
        Az alkalmazás demó adatokkal
      </figcaption>
    </figure>
  );
}
