import clsx from 'clsx';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Switch } from '@headlessui/react';
import {
  ArrowsRightLeftIcon,
  ArrowUpTrayIcon,
  ChartBarIcon,
  FlagIcon,
  FolderIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import { HideContext } from '../components/app/Amount';
import Goals from '../components/app/Goals';
import Imports from '../components/app/Imports';
import Limits from '../components/app/Limits';
import Overview from '../components/app/Overview';
import Transactions from '../components/app/Transactions';
import { Button, inputClass } from '../components/app/ui';
import useBudget from '../hooks/useBudget';
import { categoryColors } from '../lib/colors';
import { formatMonth } from '../lib/format';
import { ImportError } from '../lib/importing';
import { applyEdits, counted, listMonths } from '../lib/stats';

const VIEWS = [
  { id: 'attekintes', name: 'Áttekintés', icon: ChartBarIcon, period: true },
  { id: 'tranzakciok', name: 'Tranzakciók', icon: ArrowsRightLeftIcon, period: true },
  { id: 'keretek', name: 'Keretek', icon: MapPinIcon, period: true },
  { id: 'celok', name: 'Célok', icon: FlagIcon },
  { id: 'adatok', name: 'Adatok', icon: FolderIcon },
];
const HIDE_KEY = 'budget.hideAmounts';

export default function App() {
  const store = useBudget();
  const { budget, isDemo } = store;
  const [viewId, setViewId] = useState(VIEWS[0].id);
  const [period, setPeriod] = useState('all');
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  // The address keeps the open view, so reload and the back button work.
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      setViewId(VIEWS.some((view) => view.id === id) ? id : VIEWS[0].id);
      window.scrollTo(0, 0);
    };
    read();
    setHidden(window.localStorage.getItem(HIDE_KEY) === '1');
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const all = useMemo(
    () => (budget ? applyEdits(budget.transactions, budget.edits) : []),
    [budget]
  );
  const active = useMemo(() => counted(all), [all]);
  const months = useMemo(() => listMonths(all), [all]);
  const colorOf = useMemo(() => categoryColors(active), [active]);
  const categories = useMemo(
    () =>
      [...new Set(all.map((tx) => tx.category))].sort((a, b) => a.localeCompare(b, 'hu')),
    [all]
  );
  const spending = useMemo(
    () =>
      categories.filter((name) =>
        active.some((tx) => tx.category === name && tx.direction === 'out')
      ),
    [categories, active]
  );
  const view = VIEWS.find((item) => item.id === viewId);
  const currentPeriod = months.includes(period) ? period : 'all';

  const open = (id) => {
    window.location.hash = id;
  };

  const toggleHidden = (value) => {
    setHidden(value);
    window.localStorage.setItem(HIDE_KEY, value ? '1' : '0');
  };

  const importFile = async (file) => {
    if (!file) return;
    setBusy(true);
    setMessage(null);
    try {
      const { added, skipped } = await store.importFile(file);
      setPeriod('all');
      setMessage({
        text: `${added} új tranzakció bekerült.${
          skipped ? ` ${skipped} már megvolt, ezeket nem számoltuk újra.` : ''
        }`,
      });
      open('attekintes');
    } catch (error) {
      setMessage({
        error: true,
        text:
          error instanceof ImportError
            ? error.message
            : 'A feltöltés nem sikerült. Töltsd le újra a kivonatot, és próbáld meg még egyszer.',
      });
    } finally {
      setBusy(false);
    }
  };

  const nav = (className, itemClass) => (
    <nav aria-label="Nézetek" className={className}>
      {VIEWS.map(({ id, name, icon: Icon }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={id === viewId ? 'page' : undefined}
          className={clsx(
            itemClass,
            id === viewId ? 'bg-action/10 text-action' : 'text-ink hover:bg-ground'
          )}
        >
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          {name}
        </a>
      ))}
    </nav>
  );

  return (
    <HideContext.Provider value={hidden}>
      <Head>
        <title>{`${view.name} · Budget`}</title>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div className="min-h-screen bg-ground pb-20 lg:pb-0 lg:pl-60">
        <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-white p-4 lg:flex">
          <Link href="/" className="mb-8 mt-1 w-max rounded px-3 text-2xl font-bold">
            Budget
          </Link>
          {nav(
            'flex flex-col gap-1',
            'flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors'
          )}
        </aside>

        <header className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 pb-5 pt-5 sm:px-6 lg:px-8">
          <Link href="/" className="text-xl font-bold lg:hidden">
            Budget
          </Link>
          <h1 className="order-3 w-full text-2xl font-bold sm:order-none sm:w-auto sm:flex-1">
            {view.name}
          </h1>
          <Switch.Group>
            <span className="ml-auto flex items-center gap-2 text-sm">
              <Switch.Label>Összegek elrejtése</Switch.Label>
              <Switch
                checked={hidden}
                onChange={toggleHidden}
                className={clsx(
                  'relative inline-flex h-6 w-11 before:absolute before:-inset-2.5 before:content-[""] shrink-0 items-center rounded-full transition-colors',
                  hidden ? 'bg-action' : 'bg-[#7b8594]'
                )}
              >
                <span
                  aria-hidden="true"
                  className={clsx(
                    'h-5 w-5 rounded-full bg-white shadow transition-transform',
                    hidden ? 'translate-x-[22px]' : 'translate-x-0.5'
                  )}
                />
              </Switch>
            </span>
          </Switch.Group>
          {view.period && months.length > 0 && (
            <select
              aria-label="Időszak"
              className={`${inputClass} order-4 sm:order-none sm:!w-auto`}
              value={currentPeriod}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="all">Teljes időszak</option>
              {[...months].reverse().map((month) => (
                <option key={month} value={month}>
                  {formatMonth(month)}
                </option>
              ))}
            </select>
          )}
        </header>

        <main className="px-4 pb-10 sm:px-6 lg:px-8">
          {budget && isDemo && viewId !== 'adatok' && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-route-yellow px-5 py-3">
              <p className="text-sm">
                <strong>Demó adatokat látsz.</strong> Kitalált számok, nyugodtan
                kipróbálhatsz mindent.
              </p>
              {store.hasSaved ? (
                <Button onClick={store.openSaved}>Vissza a saját adataimhoz</Button>
              ) : (
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink hover:bg-ink/80">
                  <ArrowUpTrayIcon className="h-4 w-4" aria-hidden="true" />
                  {busy ? 'Feldolgozás…' : 'Kivonat feltöltése'}
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    className="sr-only"
                    disabled={busy}
                    onChange={(event) => {
                      importFile(event.target.files[0]);
                      event.target.value = '';
                    }}
                  />
                </label>
              )}
            </div>
          )}
          {(message || store.saveFailed) && (
            <div
              role={message?.error || store.saveFailed ? 'alert' : 'status'}
              className={clsx(
                'mb-5 flex animate-reveal items-start justify-between gap-4 rounded-xl border bg-white px-5 py-3 text-sm font-semibold',
                message?.error || store.saveFailed
                  ? 'border-danger text-danger'
                  : 'border-ok text-ok'
              )}
            >
              <p>
                {store.saveFailed
                  ? 'A böngésző nem tudta elmenteni az adatokat, ezért az oldal bezárásakor elvesznek. Törölj egy régi kivonatot, vagy szabadíts fel helyet.'
                  : message.text}
              </p>
              {message && !store.saveFailed && (
                <button
                  type="button"
                  className="-my-2 py-2 underline"
                  onClick={() => setMessage(null)}
                >
                  Bezárás
                </button>
              )}
            </div>
          )}

          {!budget && (
            <div className="space-y-5" role="status" aria-label="Betöltés">
              <div className="h-28 rounded-xl border border-line bg-white" />
              <div className="h-96 rounded-xl border border-line bg-white" />
            </div>
          )}
          {budget && viewId === 'attekintes' && (
            <Overview
              transactions={active}
              months={months}
              period={currentPeriod}
              limits={budget.limits}
              colorOf={colorOf}
              onOpen={open}
            />
          )}
          {budget && viewId === 'tranzakciok' && (
            <Transactions
              transactions={all}
              period={currentPeriod}
              categories={categories}
              colorOf={colorOf}
              onEdit={store.editTransactions}
            />
          )}
          {budget && viewId === 'keretek' && (
            <Limits
              transactions={active}
              months={months}
              period={currentPeriod}
              limits={budget.limits}
              categories={spending}
              colorOf={colorOf}
              onSet={store.setLimit}
              onRemove={store.removeLimit}
            />
          )}
          {budget && viewId === 'celok' && (
            <Goals
              goals={budget.goals}
              onSave={store.saveGoal}
              onRemove={store.removeGoal}
            />
          )}
          {budget && viewId === 'adatok' && (
            <Imports
              imports={budget.imports}
              isDemo={isDemo}
              busy={busy}
              onFile={importFile}
              onDrop={store.dropImport}
              onDeleteAll={store.deleteAll}
            />
          )}
        </main>

        {nav(
          'fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:hidden',
          'flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold'
        )}
      </div>
    </HideContext.Provider>
  );
}
