import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { categoryColors } from '../../lib/colors';
import { demoState } from '../../lib/demo';
import { formatMonth } from '../../lib/format';
import { limitProgress, listMonths, monthly } from '../../lib/stats';
import LimitLine from '../app/LimitLine';
import TimeChart from '../app/TimeChart';
import { monthlyChart } from '../app/charts';
import styles from './landing.module.scss';

// The app's own charts with the app's own demo data, so nothing here is staged.
export default function DemoYear() {
  const [demo, setDemo] = useState(null);
  // The demo year depends on today, so it is made in the browser.
  useEffect(() => setDemo(demoState()), []);

  const data = useMemo(() => {
    if (!demo) return null;
    const months = listMonths(demo.transactions);
    const month = months[months.length - 1];
    return {
      month,
      chart: monthlyChart(monthly(demo.transactions, months)),
      limits: limitProgress(demo.transactions, demo.limits, month),
      colorOf: categoryColors(demo.transactions),
    };
  }, [demo]);

  return (
    <section className={`${styles.section} py-20 lg:py-28`}>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
        <h2 className={styles.title}>
          Egy év egyben, <br />
          egy hónap közelről.
        </h2>
        <p className="max-w-[44ch] text-lg">
          Látod, mikor költöttél többet a szokásosnál, és hogyan álltál az utolsó hónapban
          a kereteiddel. A számok itt demó adatok.
        </p>
      </div>
      <div className="mt-12 grid min-h-[480px] gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        {data && (
          <>
            <TimeChart {...data.chart} />
            <div>
              <h3 className="mb-6 text-lg font-bold">
                Havi keretek, {formatMonth(data.month)}
              </h3>
              <div className="space-y-7">
                {data.limits.map((item) => (
                  <LimitLine
                    key={item.category}
                    item={item}
                    color={data.colorOf(item.category)}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
      <Link
        href="/app?demo"
        className="mt-10 inline-flex min-h-[52px] items-center rounded-lg border-2 border-ink px-6 font-semibold transition-colors hover:bg-ground"
      >
        Megnézem a demót
      </Link>
    </section>
  );
}
