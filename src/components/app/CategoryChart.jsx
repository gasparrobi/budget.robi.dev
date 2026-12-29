import { formatPercent } from '../../lib/format';
import Amount from './Amount';
import { Empty } from './ui';

// Ranked bars on one scale. The four largest categories keep their route colour everywhere.
export default function CategoryChart({ groups, colorOf }) {
  if (!groups.length) return <Empty>Ebben az időszakban nincs kiadás.</Empty>;
  const largest = groups[0].amount;
  return (
    <ul className="space-y-4">
      {groups.map((group) => (
        <li
          key={group.name}
          className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 md:grid-cols-[170px_1fr_170px]"
        >
          <span className="truncate font-semibold" title={group.name}>
            {group.name}
          </span>
          <span
            className="order-3 col-span-2 md:order-none md:col-span-1"
            aria-hidden="true"
          >
            <span
              className="block h-4 rounded-r"
              style={{
                width: `${(group.amount / largest) * 100}%`,
                background: colorOf(group.name),
              }}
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
