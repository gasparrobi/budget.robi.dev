import clsx from 'clsx';
import { useEffect, useMemo, useState } from 'react';
import { formatDate } from '../../lib/format';
import { monthOf } from '../../lib/stats';
import Amount from './Amount';
import { Button, Empty, Panel, inputClass } from './ui';

const PAGE = 50;
const NEW = '__new';

export default function Transactions({
  transactions,
  period,
  categories,
  colorOf,
  onEdit,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [naming, setNaming] = useState(null);
  const [offer, setOffer] = useState(null);

  useEffect(() => setShown(PAGE), [query, category, period]);

  const list = useMemo(() => {
    const text = query.trim().toLocaleLowerCase('hu');
    return transactions
      .filter(
        (tx) =>
          (period === 'all' || monthOf(tx) === period) &&
          (!category || tx.category === category) &&
          (!text || `${tx.partner} ${tx.category}`.toLocaleLowerCase('hu').includes(text))
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, period, category, query]);

  const recategorize = (tx, name) => {
    onEdit([tx.id], { category: name });
    const others = transactions.filter(
      (item) =>
        item.id !== tx.id &&
        item.partner === tx.partner &&
        item.direction === tx.direction &&
        item.category !== name
    );
    setOffer(
      others.length ? { partner: tx.partner, name, ids: others.map((o) => o.id) } : null
    );
    setNaming(null);
  };

  return (
    <Panel>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          aria-label="Keresés partnerre vagy kategóriára"
          placeholder="Partner vagy kategória"
          className={`${inputClass} sm:max-w-xs`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          aria-label="Szűrés kategóriára"
          className={`${inputClass} sm:max-w-[220px]`}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">Minden kategória</option>
          {categories.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>

      {offer && (
        <div
          role="status"
          className="mb-5 flex animate-reveal flex-wrap items-center justify-between gap-3 rounded-lg bg-action/10 px-4 py-3 text-sm"
        >
          <p>
            <strong>{offer.partner}</strong> még {offer.ids.length} tranzakcióban
            szerepel. Azok is ebbe a kategóriába kerüljenek: <strong>{offer.name}</strong>
            ?
          </p>
          <div className="flex gap-2">
            <Button variant="quiet" onClick={() => setOffer(null)}>
              Csak ez az egy
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onEdit(offer.ids, { category: offer.name });
                setOffer(null);
              }}
            >
              Mind áthelyezése
            </Button>
          </div>
        </div>
      )}

      {list.length ? (
        <ul className="divide-y divide-line">
          {list.slice(0, shown).map((tx) => (
            <li
              key={tx.id}
              className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-1.5 md:grid-cols-[1fr_230px_140px_110px]"
            >
              <span className={clsx('min-w-0', tx.excluded && 'text-muted')}>
                <span className="block truncate font-semibold" title={tx.partner}>
                  {tx.partner}
                </span>
                <span className="text-sm text-muted">
                  {formatDate(tx.date)}
                  {tx.excluded && ' · nem számít bele'}
                </span>
              </span>

              <span className="order-3 -ml-3 md:order-none md:ml-0">
                {naming === tx.id ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      const name = new FormData(event.currentTarget).get('name').trim();
                      if (name) recategorize(tx, name);
                    }}
                  >
                    <input
                      name="name"
                      autoFocus
                      required
                      maxLength={40}
                      aria-label="Új kategória neve"
                      placeholder="Új kategória, majd Enter"
                      className={inputClass}
                      onBlur={() => setNaming(null)}
                      onKeyDown={(event) => event.key === 'Escape' && setNaming(null)}
                    />
                  </form>
                ) : (
                  <span className="relative block">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full transition-colors duration-200"
                      style={{ background: colorOf(tx.category) }}
                    />
                    <select
                      aria-label={`Kategória: ${tx.partner}, ${formatDate(tx.date)}`}
                      className={`${inputClass} !border-transparent !pl-8 hover:!border-line-strong focus:!border-action`}
                      value={tx.category}
                      onChange={(event) =>
                        event.target.value === NEW
                          ? setNaming(tx.id)
                          : recategorize(tx, event.target.value)
                      }
                    >
                      {categories.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                      <option value={NEW}>Új kategória…</option>
                    </select>
                  </span>
                )}
              </span>

              <span
                className={clsx(
                  'text-right font-semibold tabular-nums',
                  tx.excluded && 'text-muted line-through',
                  !tx.excluded && tx.direction === 'in' && 'text-ok'
                )}
              >
                {tx.direction === 'in' ? '+' : '−'}
                <Amount value={tx.amount} />
              </span>

              <span className="order-4 text-right md:order-none">
                <Button
                  variant="quiet"
                  className="-mr-3 !px-3 !font-medium !text-muted hover:!text-ink"
                  aria-label={`${tx.excluded ? 'Visszavétel' : 'Kihagyás'}: ${
                    tx.partner
                  }, ${formatDate(tx.date)}`}
                  onClick={() => onEdit([tx.id], { excluded: !tx.excluded })}
                >
                  {tx.excluded ? 'Visszavétel' : 'Kihagyás'}
                </Button>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>
          Nincs a szűrésnek megfelelő tranzakció. Próbálj másik időszakot vagy keresést.
        </Empty>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p>
          {Math.min(shown, list.length)} / {list.length} tranzakció
        </p>
        {list.length > shown && (
          <Button onClick={() => setShown(shown + PAGE)}>Továbbiak mutatása</Button>
        )}
      </div>
    </Panel>
  );
}
