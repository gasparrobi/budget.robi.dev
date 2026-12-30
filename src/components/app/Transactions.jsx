import clsx from 'clsx';
import { useEffect, useMemo, useState } from 'react';
import { formatDate } from '../../lib/format';
import { monthOf } from '../../lib/stats';
import Amount from './Amount';
import CategoryIcon from './CategoryIcon';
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
          className="mb-5 flex animate-reveal flex-wrap items-center justify-between gap-3 rounded-[22px] bg-white/70 px-5 py-3 text-sm"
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
        <ul>
          {list.slice(0, shown).map((tx, index) => (
            <li key={tx.id}>
              {list[index - 1]?.date !== tx.date && (
                <h2
                  className={clsx(
                    'flex items-center gap-4 pb-1 text-sm font-normal text-muted after:h-px after:flex-1 after:bg-line',
                    index > 0 && 'pt-4'
                  )}
                >
                  {formatDate(tx.date)}
                </h2>
              )}
              <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-2 md:grid-cols-[1fr_230px_140px_110px]">
                <span
                  className={clsx(
                    'flex min-w-0 items-center gap-3',
                    tx.excluded && 'text-muted'
                  )}
                >
                  <CategoryIcon name={tx.category} color={colorOf(tx.category)} />
                  <span className="min-w-0">
                    <span className="block truncate" title={tx.partner}>
                      {tx.partner}
                    </span>
                    {tx.excluded && (
                      <span className="text-sm text-muted">nem számít bele</span>
                    )}
                  </span>
                </span>

                <span className="order-3 ml-11 md:order-none md:ml-0">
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
                    <select
                      aria-label={`Kategória: ${tx.partner}, ${formatDate(tx.date)}`}
                      className={`${inputClass} !bg-transparent !pl-3 text-muted hover:!bg-white/60 focus:!bg-white`}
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
                  )}
                </span>

                <span
                  className={clsx(
                    'text-right font-normal tabular-nums',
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
                    className="-mr-3 !px-3 !font-normal !text-muted no-underline hover:!text-ink"
                    aria-label={`${tx.excluded ? 'Visszavétel' : 'Kihagyás'}: ${
                      tx.partner
                    }, ${formatDate(tx.date)}`}
                    onClick={() => onEdit([tx.id], { excluded: !tx.excluded })}
                  >
                    {tx.excluded ? 'Visszavétel' : 'Kihagyás'}
                  </Button>
                </span>
              </div>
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
