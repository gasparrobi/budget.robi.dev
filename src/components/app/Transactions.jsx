import clsx from 'clsx';
import { useEffect, useMemo, useState } from 'react';
import { ArrowDownTrayIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { downloadSheet } from '../../lib/exporting';
import {
  NO_FILTERS,
  filterTransactions,
  matchingParts,
  sortTransactions,
} from '../../lib/filtering';
import { ruleFinder, putRule } from '../../lib/rules';
import { applyEdits, counted, totals } from '../../lib/stats';
import Amount from './Amount';
import CategoryPicker from './CategoryPicker';
import RulesPanel from './RulesPanel';
import TransactionFilters from './TransactionFilters';
import TransactionTable from './TransactionTable';
import { Button, Empty, Panel } from './ui';

const PAGE = 50;
const NONE = new Set();

const Sums = ({ transactions }) => {
  const { income, expense } = totals(transactions);
  return (
    <>
      {expense > 0 && (
        <span className="whitespace-nowrap">
          Kiadás: <Amount value={expense} />
        </span>
      )}
      {income > 0 && (
        <span className="whitespace-nowrap">
          Bevétel: <Amount value={income} />
        </span>
      )}
    </>
  );
};

const doneText = (change, count) => {
  if (change.parts) return `A tranzakció ${change.parts.length} részre osztva.`;
  if (change.category) return `${count} tranzakció ide került: ${change.category}.`;
  if ('parts' in change) return 'A felosztás törölve.';
  if (change.removed) {
    return `${count} tranzakció törölve. A „Törölt” állapotnál később is visszaállíthatod.`;
  }
  if (change.removed === false) return `${count} tranzakció visszaállítva.`;
  return change.excluded
    ? `${count} tranzakció kihagyva, nem számít bele az összegekbe.`
    : `${count} tranzakció újra beleszámít.`;
};

export default function Transactions({
  transactions,
  period,
  categories,
  colorOf,
  edits,
  rules,
  onEdit,
  onRules,
  onUndo,
}) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState({ by: 'date', down: true });
  const [shown, setShown] = useState(PAGE);
  const [picked, setPicked] = useState(NONE);
  const [done, setDone] = useState(null);
  const [showRules, setShowRules] = useState(false);

  const list = useMemo(
    () => sortTransactions(filterTransactions(transactions, filters, period), sort),
    [transactions, filters, period, sort]
  );
  // Only what the filters let through can be selected, so nothing unseen gets changed.
  const chosen = useMemo(() => list.filter((tx) => picked.has(tx.id)), [list, picked]);
  const selected = useMemo(() => new Set(chosen.map((tx) => tx.id)), [chosen]);

  useEffect(() => {
    setShown(PAGE);
    setPicked(NONE);
  }, [filters, period]);

  const apply = (items, wanted, offer = null) => {
    // One category for the whole transaction takes the place of its parts.
    const change = wanted.category ? { ...wanted, parts: undefined } : wanted;
    const ids = items.map((tx) => tx.id);
    const before = Object.fromEntries(ids.map((id) => [id, edits[id]]));
    onEdit(ids, change);
    // What leaves the list also leaves the selection, and stays out after an undo.
    if (change.removed !== undefined) {
      setPicked(new Set([...selected].filter((id) => !ids.includes(id))));
    }
    setDone({ text: doneText(change, items.length), ids, before, offer });
  };

  const recategorize = (tx, category) => {
    const others = transactions.filter(
      (item) =>
        item.id !== tx.id &&
        !item.removed &&
        !item.parts &&
        item.partner === tx.partner &&
        item.direction === tx.direction &&
        item.category !== category
    );
    // No rule is offered when one already says the same.
    const wantsRule = ruleFinder(rules)(tx)?.category !== category;
    apply(
      [tx],
      { category },
      others.length || wantsRule ? { tx, category, others, wantsRule } : null
    );
  };

  const changeRules = (next, text) => {
    const moved = applyEdits(transactions, edits, next).filter(
      (tx, index) => tx.category !== transactions[index].category
    ).length;
    onRules(next);
    setDone({
      text: `${text} ${
        moved ? `${moved} tranzakció került át.` : 'Most egy tranzakció sem változott.'
      }`,
      ids: [],
      before: {},
      rules,
    });
  };

  const inTrash = filters.state === 'removed';
  const allExcluded = chosen.length > 0 && chosen.every((tx) => tx.excluded);
  const dark = 'rounded-full px-4 min-h-[44px] text-[15px] focus-visible:outline-white';

  return (
    <Panel>
      <TransactionFilters
        filters={filters}
        categories={categories}
        sort={sort}
        onChange={setFilters}
        onSort={setSort}
      />

      <div className="float-right -mr-3 -mt-3 flex flex-col items-end sm:flex-row">
        {list.length > 0 && (
          <Button
            variant="quiet"
            className="!px-3"
            onClick={() =>
              downloadSheet(matchingParts(list, filters)).catch(() =>
                setDone({
                  text: 'Az exportálás nem sikerült. Próbáld meg még egyszer.',
                })
              )
            }
          >
            <ArrowDownTrayIcon className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
            Excel fájl
          </Button>
        )}
        <Button
          variant="quiet"
          aria-expanded={showRules}
          className="!px-3"
          onClick={() => setShowRules(!showRules)}
        >
          Partnerszabályok{rules.length > 0 && ` (${rules.length})`}
        </Button>
      </div>
      {showRules && (
        <div className="clear-right">
          <RulesPanel
            transactions={transactions}
            edits={edits}
            rules={rules}
            categories={categories}
            onRules={changeRules}
          />
        </div>
      )}
      <p className="mb-1 flex flex-wrap gap-x-5 text-sm tabular-nums text-muted">
        <span className="text-ink">{list.length} tranzakció</span>
        <Sums transactions={matchingParts(inTrash ? list : counted(list), filters)} />
      </p>

      {list.length ? (
        <TransactionTable
          rows={list.slice(0, shown)}
          total={list.length}
          sort={sort}
          onSort={setSort}
          selected={selected}
          onSelect={(ids, on) => {
            const next = new Set(selected);
            ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
            setPicked(next);
          }}
          onSelectAll={(on) => setPicked(on ? new Set(list.map((tx) => tx.id)) : NONE)}
          categories={categories}
          colorOf={colorOf}
          onCategory={recategorize}
          onChange={apply}
        />
      ) : (
        <Empty>
          {inTrash
            ? 'Nincs törölt tranzakció ebben a szűrésben.'
            : 'Nincs a szűrésnek megfelelő tranzakció. Próbálj másik időszakot vagy keresést.'}
        </Empty>
      )}

      {list.length > shown && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <p>
            {shown} / {list.length} látszik
          </p>
          <Button onClick={() => setShown(shown + PAGE)}>Továbbiak mutatása</Button>
        </div>
      )}

      {/* On phones the selection bar takes the place of the menu until it is closed. */}
      <div
        className={clsx(
          'fixed inset-x-3 z-30 space-y-2 lg:sticky lg:bottom-8 lg:mt-5',
          chosen.length
            ? 'bottom-[max(12px,env(safe-area-inset-bottom))]'
            : 'bottom-[calc(84px+env(safe-area-inset-bottom))]'
        )}
      >
        <div role="status">
          {done && (
            <div className="flex animate-reveal flex-wrap items-center gap-x-4 gap-y-1 rounded-panel bg-white py-2 pl-5 pr-2 text-sm shadow-[0_12px_32px_rgb(8_8_12/0.16)]">
              <p className="min-w-0 flex-1 py-1">
                {done.text}
                {done.offer?.others.length > 0 && (
                  <>
                    {' '}
                    <strong className="font-medium">
                      {done.offer.tx.partner}
                    </strong> még {done.offer.others.length} tranzakcióban szerepel.
                  </>
                )}
              </p>
              <div className="ml-auto flex flex-wrap justify-end max-[639px]:order-2 max-[639px]:w-full">
                {done.offer?.wantsRule && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      const { tx, category } = done.offer;
                      changeRules(
                        putRule(rules, {
                          text: tx.partner,
                          direction: tx.direction,
                          category,
                        }),
                        `Szabály elmentve: ${tx.partner} → ${category}.`
                      );
                    }}
                  >
                    Mindig ide kerüljön
                  </Button>
                )}
                {done.offer?.others.length > 0 && (
                  <Button
                    variant="quiet"
                    onClick={() =>
                      apply(done.offer.others, { category: done.offer.category })
                    }
                  >
                    Azokat is áthelyezem
                  </Button>
                )}
                {done.ids && (
                  <Button
                    variant="quiet"
                    onClick={() => {
                      onUndo(done);
                      setDone(null);
                    }}
                  >
                    Visszavonás
                  </Button>
                )}
              </div>
              <Button
                variant="quiet"
                className="self-start !px-3 max-[639px]:order-1"
                aria-label="Üzenet bezárása"
                onClick={() => setDone(null)}
              >
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
        {chosen.length > 0 && (
          <div
            role="group"
            aria-label="Műveletek a kijelölt tranzakciókkal"
            className="flex animate-reveal flex-wrap items-center gap-x-1 gap-y-2 rounded-panel bg-black p-2 pl-5 text-white"
          >
            <p className="mr-auto flex min-w-0 flex-wrap gap-x-4 py-1 text-[15px] tabular-nums">
              {chosen.length} kijelölve
              <span className="flex flex-wrap gap-x-4 text-white/75">
                <Sums transactions={matchingParts(chosen, filters)} />
              </span>
            </p>
            <button
              type="button"
              aria-label="Kijelölés megszüntetése"
              className={`${dark} order-1 !px-3 hover:bg-white/[0.16] sm:order-last`}
              onClick={() => setPicked(NONE)}
            >
              <XMarkIcon className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="order-2 flex w-full flex-wrap items-center gap-1 sm:order-1 sm:w-auto">
              {inTrash ? (
                <button
                  type="button"
                  className={`${dark} bg-white text-ink hover:bg-white/80`}
                  onClick={() => apply(chosen, { removed: false })}
                >
                  Visszaállítás
                </button>
              ) : (
                <>
                  <div className="min-w-0 grow basis-[150px] text-ink sm:w-[210px] sm:grow-0 sm:basis-auto">
                    <CategoryPicker
                      label="A kijelöltek új kategóriája"
                      placeholder="Áthelyezés ide…"
                      categories={categories}
                      className="!bg-white"
                      onPick={(category) => apply(chosen, { category })}
                    />
                  </div>
                  <button
                    type="button"
                    className={`${dark} hover:bg-white/[0.16]`}
                    onClick={() => apply(chosen, { excluded: !allExcluded })}
                  >
                    {allExcluded ? 'Visszavétel' : 'Kihagyás'}
                  </button>
                  <button
                    type="button"
                    className={`${dark} hover:bg-white/[0.16]`}
                    onClick={() => apply(chosen, { removed: true })}
                  >
                    Törlés
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
