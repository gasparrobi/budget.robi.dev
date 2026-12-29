import { formatPercent } from '../../lib/format';
import useRankMotion from '../../hooks/useRankMotion';
import Amount from './Amount';
import Bar from './Bar';
import { Empty } from './ui';

// Ranked bars on one scale. The four largest categories keep their route colour everywhere.
export default function CategoryChart({ groups, colorOf }) {
  const list = useRankMotion(groups);
  if (!groups.length) return <Empty>Ebben az időszakban nincs kiadás.</Empty>;
  const largest = groups[0].amount;
  return (
    <ul ref={list} className="space-y-4">
      {groups.map((group) => (
        <li
          key={group.name}
          data-rank={group.name}
          className="relative grid bg-white grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 md:grid-cols-[170px_1fr_170px]"
        >
          <span className="truncate font-semibold" title={group.name}>
            {group.name}
          </span>
          <span
            className="order-3 col-span-2 md:order-none md:col-span-1"
            aria-hidden="true"
          >
            <Bar
              value={group.amount / largest}
              color={colorOf(group.name)}
              className="h-4"
              rounded="rounded-r"
            />
          </span>
          <span className="flex items-baseline justify-end gap-3 tabular-nums">
            <Amount value={group.amount} className="font-semibold" />
            <span className="w-10 text-right text-sm text-muted">
              {formatPercent(group.share)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
