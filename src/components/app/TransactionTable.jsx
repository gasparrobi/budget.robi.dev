import clsx from 'clsx';
import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon } from '@heroicons/react/20/solid';
import { formatDate } from '../../lib/format';
import Amount from './Amount';
import CategoryIcon from './CategoryIcon';
import CategoryPicker from './CategoryPicker';
import SplitEditor from './SplitEditor';
import { Button } from './ui';

const COLUMNS = [
  { by: 'date', name: 'Dátum', className: 'hidden md:table-cell md:w-[130px]' },
  { by: 'partner', name: 'Partner' },
  { by: 'category', name: 'Kategória', className: 'hidden md:table-cell md:w-[230px]' },
  { by: 'amount', name: 'Összeg', className: 'w-[104px] md:w-[140px]', right: true },
];

// Three columns are hidden on phones. A cell that spans more than what is shown would add
// empty columns and squeeze the rest.
const useColumnCount = () => {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const read = () => setWide(query.matches);
    read();
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, []);
  return wide ? 6 : 3;
};

// The label gives the small box a finger-sized target.
const Check = ({ some = false, label, ...props }) => {
  const box = useRef(null);
  useEffect(() => {
    box.current.indeterminate = some;
  }, [some]);
  return (
    <label className="-ml-3 flex h-11 w-11 cursor-pointer select-none items-center justify-center">
      <input
        ref={box}
        type="checkbox"
        aria-label={label}
        className="h-5 w-5 cursor-pointer rounded-md border-line-strong bg-white/70 text-indigo focus:ring-indigo"
        {...props}
      />
    </label>
  );
};

export default function TransactionTable({
  rows,
  total,
  sort,
  onSort,
  selected,
  onSelect,
  onSelectAll,
  categories,
  colorOf,
  onCategory,
  onChange,
}) {
  const last = useRef(null);
  const columns = useColumnCount();
  const [splitting, setSplitting] = useState(null);

  // With Shift, the box also sets every row since the last one touched.
  const toggle = (index, on, shift) => {
    const from = shift && last.current !== null ? last.current : index;
    last.current = index;
    const [first, end] = from < index ? [from, index] : [index, from];
    onSelect(
      rows.slice(first, end + 1).map((tx) => tx.id),
      on
    );
  };

  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="sr-only">Tranzakciók</caption>
      <thead>
        <tr className="border-b border-line text-sm text-muted">
          <th scope="col" className="w-10 p-0">
            <Check
              label={`Mind a ${total} tranzakció kijelölése`}
              checked={selected.size === total}
              some={selected.size > 0 && selected.size < total}
              onChange={() => onSelectAll(selected.size < total)}
            />
          </th>
          {COLUMNS.map(({ by, name, className, right }) => {
            const current = sort.by === by;
            const Arrow = sort.down ? ArrowDownIcon : ArrowUpIcon;
            return (
              <th
                key={by}
                scope="col"
                aria-sort={current ? (sort.down ? 'descending' : 'ascending') : undefined}
                className={clsx('p-0 font-normal', className)}
              >
                <button
                  type="button"
                  className={clsx(
                    'flex min-h-[44px] w-full items-center gap-1 rounded transition-colors hover:text-ink',
                    right && 'justify-end',
                    by === 'category' && 'pl-3',
                    current && 'text-ink'
                  )}
                  onClick={() =>
                    onSort({
                      by,
                      // Dates and amounts are most useful from the top, names from A.
                      down: current ? !sort.down : by === 'date' || by === 'amount',
                    })
                  }
                >
                  {name}
                  {current && <Arrow className="h-4 w-4" aria-hidden="true" />}
                </button>
              </th>
            );
          })}
          <th scope="col" className="hidden md:table-cell md:w-[130px]">
            <span className="sr-only">Művelet</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((tx, index) => {
          const about = `${tx.partner}, ${formatDate(tx.date)}`;
          const names = tx.parts?.map((part) => part.category).join(', ');
          const isOpen = splitting === tx.id && !tx.removed;
          const picker = tx.parts ? (
            <button
              type="button"
              aria-expanded={isOpen}
              aria-label={`Felosztva: ${names}. ${about}`}
              title={names}
              className="block min-h-[44px] w-full truncate rounded-full px-3 text-left text-[15px] text-muted transition-colors hover:bg-white/60"
              onClick={() => setSplitting(isOpen ? null : tx.id)}
            >
              {tx.parts.length} részre osztva: {names}
            </button>
          ) : (
            <CategoryPicker
              label={`Kategória: ${about}`}
              value={tx.category}
              categories={categories}
              className="!bg-transparent !pl-3 text-muted hover:!bg-white/60 focus:!bg-white"
              onPick={(name) => onCategory(tx, name)}
              onSplit={() => setSplitting(tx.id)}
            />
          );
          return (
            <Fragment key={tx.id}>
              <tr
                className={clsx(
                  'transition-colors last:border-0',
                  !isOpen && 'border-b border-line',
                  selected.has(tx.id) ? 'bg-indigo/10' : 'hover:bg-white/30'
                )}
              >
                <td className="p-0 align-top md:align-middle">
                  <div className="flex h-[60px] items-center">
                    <Check
                      label={`Kijelölés: ${about}`}
                      checked={selected.has(tx.id)}
                      onChange={(event) =>
                        toggle(index, event.target.checked, event.nativeEvent.shiftKey)
                      }
                    />
                  </div>
                </td>
                <td className="hidden whitespace-nowrap p-0 text-sm text-muted md:table-cell">
                  {formatDate(tx.date)}
                </td>
                <td className="p-0 py-2 pr-3">
                  <div className="flex items-center gap-3">
                    <CategoryIcon
                      name={tx.category}
                      color={colorOf(tx.category)}
                      className="max-[359px]:!hidden"
                    />
                    <div className={clsx('min-w-0', tx.excluded && 'text-muted')}>
                      <span className="block truncate" title={tx.partner}>
                        {tx.partner}
                      </span>
                      <span className="block truncate text-sm text-muted">
                        <span className="md:hidden">{formatDate(tx.date)}</span>
                        {tx.excluded && (
                          <>
                            <span className="md:hidden">, </span>nem számít bele
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="relative -ml-3 w-[calc(100%+100px)] min-[360px]:ml-11 min-[360px]:w-[calc(100%+44px)] md:hidden">
                    {!tx.removed && picker}
                  </div>
                </td>
                <td className="hidden p-0 md:table-cell">
                  {tx.removed ? (
                    <span className="block truncate pl-3 text-[15px] text-muted">
                      {names ?? tx.category}
                    </span>
                  ) : (
                    picker
                  )}
                </td>
                <td
                  className={clsx(
                    'whitespace-nowrap p-0 text-right align-top leading-[60px] tabular-nums md:align-middle',
                    tx.excluded && 'text-muted line-through',
                    !tx.excluded && tx.direction === 'in' && 'text-ok'
                  )}
                >
                  {tx.direction === 'in' ? '+' : '−'}
                  <Amount value={tx.amount} />
                </td>
                <td className="hidden p-0 text-right md:table-cell">
                  {tx.removed ? (
                    <Button
                      variant="quiet"
                      className="!px-3"
                      aria-label={`Visszaállítás: ${about}`}
                      onClick={() => onChange([tx], { removed: false })}
                    >
                      Visszaállítás
                    </Button>
                  ) : (
                    <Button
                      variant="quiet"
                      className="!px-3"
                      aria-label={`${tx.excluded ? 'Visszavétel' : 'Kihagyás'}: ${about}`}
                      onClick={() => onChange([tx], { excluded: !tx.excluded })}
                    >
                      {tx.excluded ? 'Visszavétel' : 'Kihagyás'}
                    </Button>
                  )}
                </td>
              </tr>
              {isOpen && (
                <tr className="border-b border-line">
                  <td colSpan={columns} className="p-0 md:pl-[170px]">
                    <SplitEditor
                      tx={tx}
                      categories={categories}
                      onSave={(parts) => {
                        onChange([tx], { parts });
                        setSplitting(null);
                      }}
                      onClear={() => {
                        onChange([tx], { parts: undefined });
                        setSplitting(null);
                      }}
                      onClose={() => setSplitting(null)}
                    />
                  </td>
                </tr>
              )}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}
