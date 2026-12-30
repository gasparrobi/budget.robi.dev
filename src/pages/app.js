import clsx from 'clsx';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowsRightLeftIcon,
  ArrowUpTrayIcon,
  ChartBarIcon,
  ChartPieIcon,
  EyeIcon,
  EyeSlashIcon,
  FlagIcon,
  FolderIcon,
} from '@heroicons/react/24/outline';
import { HideContext } from '../components/app/Amount';
import Categories from '../components/app/Categories';
import { StyleContext } from '../components/app/CategoryIcon';
import Goals from '../components/app/Goals';
import Imports from '../components/app/Imports';
import Limits from '../components/app/Limits';
import Overview from '../components/app/Overview';
import Recurring from '../components/app/Recurring';
import Transfers from '../components/app/Transfers';
import Transactions from '../components/app/Transactions';
import { Button, inputClass } from '../components/app/ui';
import useBudget from '../hooks/useBudget';
import { categoryColors } from '../lib/colors';
import { formatMonth } from '../lib/format';
import { ImportError } from '../lib/importing';
import { findRecurring, splitRecurring } from '../lib/recurring';
import { forecastMonth } from '../lib/forecast';
import { expandSplits } from '../lib/splits';
import { applyTransfers } from '../lib/transfers';
import { applyEdits, counted, listMonths, unfinishedMonth } from '../lib/stats';

const VIEWS = [
  { id: 'attekintes', name: 'Áttekintés', icon: ChartBarIcon, period: true },
  { id: 'tranzakciok', name: 'Tranzakciók', icon: ArrowsRightLeftIcon, period: true },
  {
    id: 'ismetlodo',
    name: 'Ismétlődő',
    about: 'Előfizetések és számlák',
    parent: 'tranzakciok',
  },
  {
    id: 'atvezetesek',
    name: 'Átvezetések',
    about: 'Saját számlák között',
    parent: 'tranzakciok',
  },
  {
    id: 'kategoriak',
    name: 'Kategóriák',
    about: 'Név, szín, ikon',
    parent: 'tranzakciok',
  },
  { id: 'keretek', name: 'Keretek', icon: ChartPieIcon, period: true },
  { id: 'celok', name: 'Célok', icon: FlagIcon, about: 'Megtakarítás' },
  { id: 'adatok', name: 'Adatok', icon: FolderIcon, about: 'Kivonatok' },
];
const MENU = VIEWS.filter((view) => !view.parent);
const NO_STYLES = {};
const HIDE_KEY = 'budget.hideAmounts';

export default function App() {
  const store = useBudget();
  const { budget, isDemo } = store;
  const [viewId, setViewId] = useState(VIEWS[0].id);
  const [period, setPeriod] = useState('all');
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [marks, setMarks] = useState(false);

  // The address keeps the open view, so reload and the back button work.
  useEffect(() => {
    const read = () => {
      const id = window.location.hash.slice(1);
      setViewId(VIEWS.some((view) => view.id === id) ? id : VIEWS[0].id);
      window.scrollTo(0, 0);
    };
    read();
    setHidden(window.localStorage.getItem(HIDE_KEY) === '1');
    // The mark in the menu fades in at the opened view, but not on the first load.
    const change = () => {
      setMarks(true);
      read();
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  const { all, transfers } = useMemo(() => {
    const { transactions = [], edits, rules, names, transfers: answers } = budget ?? {};
    return applyTransfers(applyEdits(transactions, edits, rules, names), edits, answers);
  }, [budget]);
  const active = useMemo(() => counted(all), [all]);
  // The same transactions with split ones in parts, for everything counted by category.
  const parts = useMemo(() => expandSplits(active), [active]);
  const kept = useMemo(() => expandSplits(all.filter((tx) => !tx.removed)), [all]);
  const recurring = useMemo(
    () => splitRecurring(findRecurring(active), budget?.ignored),
    [active, budget?.ignored]
  );
  const forecast = useMemo(() => forecastMonth(parts, recurring), [parts, recurring]);
  const unfinished = useMemo(() => unfinishedMonth(active), [active]);
  const months = useMemo(() => listMonths(kept), [kept]);
  const colorOf = useMemo(
    () => categoryColors(parts, budget?.styles),
    [parts, budget?.styles]
  );
  const categories = useMemo(
    () =>
      [...new Set(kept.map((tx) => tx.category))].sort((a, b) =>
        a.localeCompare(b, 'hu')
      ),
    [kept]
  );
  const spending = useMemo(
    () =>
      categories.filter((name) =>
        parts.some((tx) => tx.category === name && tx.direction === 'out')
      ),
    [categories, parts]
  );
  const view = VIEWS.find((item) => item.id === viewId);
  // A limit belongs to one month, so that view has no "whole period".
  const oneMonth = viewId === 'keretek';
  const fallback = oneMonth && months.length ? months[months.length - 1] : 'all';
  const currentPeriod = months.includes(period) ? period : fallback;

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
      const { added, skipped, sorted } = await store.importFile(file);
      setPeriod('all');
      setMessage({
        text: `${added} új tranzakció bekerült.${
          skipped ? ` ${skipped} már megvolt, ezeket nem számoltuk újra.` : ''
        }${sorted ? ` ${sorted} tranzakciót a szabályaid soroltak be.` : ''}`,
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

  const inMenu = view.parent ?? viewId;
  const place = MENU.findIndex(({ id }) => id === inMenu);
  const nav = (className, itemClass, markClass, markMove) => (
    <nav aria-label="Nézetek" className={className}>
      <span
        key={inMenu}
        aria-hidden="true"
        className={clsx('absolute', marks && 'animate-fade', markClass)}
        style={{ transform: markMove }}
      />
      {MENU.map(({ id, name, icon: Icon }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={id === viewId ? 'page' : id === inMenu ? 'true' : undefined}
          className={clsx(
            'relative transition-colors',
            itemClass,
            id === inMenu && '!text-white'
          )}
        >
          <Icon className="h-5 w-5 shrink-0" strokeWidth={1.4} aria-hidden="true" />
          {name}
        </a>
      ))}
    </nav>
  );
  const Eye = hidden ? EyeSlashIcon : EyeIcon;

  return (
    <HideContext.Provider value={hidden}>
      <StyleContext.Provider value={budget?.styles ?? NO_STYLES}>
        <Head>
          <title>{`${view.name} · Budget`}</title>
          <meta name="robots" content="noindex" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <div className="screen min-h-screen pb-28 lg:m-5 lg:min-h-[calc(100vh-40px)] lg:rounded-screen lg:border-2 lg:border-white/60 lg:pb-0 lg:pl-[236px]">
          <aside className="fixed bottom-5 left-5 top-5 hidden w-[236px] flex-col p-6 lg:flex">
            <Link
              href="/"
              className="mb-9 mt-1 w-max rounded px-4 text-[28px] leading-none"
            >
              Budget
            </Link>
            {nav(
              'relative grid auto-rows-fr gap-1.5',
              'flex min-h-[46px] items-center gap-3 rounded-full px-4 text-muted hover:text-ink',
              'inset-x-0 top-0 h-[calc((100%-24px)/5)] rounded-full bg-black',
              `translateY(calc(${place} * (100% + 6px)))`
            )}
          </aside>

          <header className="flex flex-wrap items-center gap-3 px-4 pb-6 pt-5 sm:px-6 lg:px-6 lg:pt-7">
            <Link
              href="/"
              className="mr-auto rounded py-2 text-2xl leading-none sm:hidden"
            >
              Budget
            </Link>
            <h1 className="order-3 w-full sm:order-none sm:w-auto sm:mr-auto text-[32px] font-normal leading-[1.12] tracking-[-0.02em] sm:text-[38px]">
              {view.name}
              <span
                className={clsx(
                  'font-extralight text-soft',
                  view.period ? 'hidden sm:block' : 'block'
                )}
              >
                {!view.period || !months.length
                  ? view.about
                  : currentPeriod === 'all'
                  ? 'Teljes időszak'
                  : formatMonth(currentPeriod)}
              </span>
            </h1>
            <button
              type="button"
              role="switch"
              aria-checked={hidden}
              aria-label="Összegek elrejtése"
              title={hidden ? 'Összegek mutatása' : 'Összegek elrejtése'}
              className="disc h-12 w-12 transition-colors hover:bg-white"
              onClick={() => toggleHidden(!hidden)}
            >
              <Eye className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
            </button>
            {view.period && months.length > 0 && (
              <select
                aria-label="Időszak"
                className={`${inputClass} order-4 !min-h-[48px] sm:order-none sm:!w-auto`}
                value={currentPeriod}
                onChange={(event) => setPeriod(event.target.value)}
              >
                {!oneMonth && <option value="all">Teljes időszak</option>}
                {[...months].reverse().map((month) => (
                  <option key={month} value={month}>
                    {formatMonth(month)}
                  </option>
                ))}
              </select>
            )}
          </header>

          <main className="px-4 pb-8 sm:px-6">
            {budget && isDemo && viewId !== 'adatok' && (
              <div className="glass mb-4 flex flex-wrap items-center justify-between gap-3 rounded-panel py-3 pl-5 pr-3">
                <p className="text-sm">
                  <strong className="font-medium">Demó adatokat látsz.</strong> Kitalált
                  számok, nyugodtan kipróbálhatsz mindent.
                </p>
                {store.hasSaved ? (
                  <Button onClick={store.openSaved}>Vissza a saját adataimhoz</Button>
                ) : (
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-black px-5 text-[15px] text-white focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-indigo hover:bg-ink/80">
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
                  'mb-4 flex animate-reveal items-start justify-between gap-4 rounded-panel bg-white/80 px-5 py-3.5 text-[15px]',
                  message?.error || store.saveFailed ? 'text-danger' : 'text-ok'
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
              <div className="space-y-4" role="status" aria-label="Betöltés">
                <div className="glass h-48 rounded-panel" />
                <div className="glass h-96 rounded-panel" />
              </div>
            )}
            {budget && viewId === 'attekintes' && (
              <Overview
                transactions={parts}
                months={months}
                period={currentPeriod}
                limits={budget.limits}
                goals={budget.goals}
                colorOf={colorOf}
                recurring={recurring.active}
                forecast={forecast}
                unfinished={unfinished}
                transfers={transfers.open}
                onOpen={open}
              />
            )}
            {budget && inMenu === 'tranzakciok' && (
              <nav aria-label="Tranzakciók nézetei" className="mb-4 flex flex-wrap gap-2">
                {[
                  ['tranzakciok', 'Lista'],
                  ['ismetlodo', 'Ismétlődő'],
                  ['atvezetesek', 'Átvezetések', transfers.open.length],
                  ['kategoriak', 'Kategóriák'],
                ].map(([id, name, count]) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    aria-current={id === viewId ? 'page' : undefined}
                    className={clsx(
                      'inline-flex min-h-[44px] items-center rounded-full px-5 text-[15px] transition-colors',
                      id === viewId ? 'bg-black text-white' : 'bg-white/50 hover:bg-white'
                    )}
                  >
                    {name}
                    {count > 0 && ` (${count})`}
                  </a>
                ))}
              </nav>
            )}
            {budget && viewId === 'kategoriak' && (
              <Categories
                transactions={kept}
                limits={budget.limits}
                rules={budget.rules}
                styles={budget.styles}
                colorOf={colorOf}
                onRename={store.rename}
                onStyle={store.setStyle}
                onUndo={store.undoRename}
              />
            )}
            {budget && viewId === 'atvezetesek' && (
              <Transfers {...transfers} onAnswer={store.answerTransfer} />
            )}
            {budget && viewId === 'ismetlodo' && (
              <Recurring
                {...recurring}
                until={active.reduce((last, tx) => (tx.date > last ? tx.date : last), '')}
                colorOf={colorOf}
                onIgnore={store.ignorePayment}
              />
            )}
            {budget && viewId === 'tranzakciok' && (
              <Transactions
                transactions={all}
                period={currentPeriod}
                categories={categories}
                colorOf={colorOf}
                edits={budget.edits}
                onEdit={store.editTransactions}
                rules={budget.rules}
                onRules={store.setRules}
                onUndo={store.undoEdits}
              />
            )}
            {budget && viewId === 'keretek' && (
              <Limits
                transactions={parts}
                months={months}
                period={currentPeriod}
                limits={budget.limits}
                forecast={forecast}
                unfinished={unfinished}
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
                budget={budget}
                isDemo={isDemo}
                hasSaved={store.hasSaved}
                onRestore={(state) => {
                  store.restore(state);
                  setPeriod('all');
                  setMessage({
                    text: `${state.transactions.length} tranzakciót töltöttünk vissza a mentésből.`,
                  });
                  open('attekintes');
                }}
                busy={busy}
                onFile={importFile}
                onDrop={store.dropImport}
                onDeleteAll={store.deleteAll}
              />
            )}
          </main>

          {nav(
            'fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md rounded-[30px] bg-black p-1.5 lg:hidden',
            'flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[24px] text-[11px] text-white/75 focus-visible:outline-white',
            'bottom-1.5 left-1.5 top-1.5 w-[calc((100%-12px)/5)] rounded-[24px] bg-white/[0.16]',
            `translateX(${place * 100}%)`
          )}
        </div>
      </StyleContext.Provider>
    </HideContext.Provider>
  );
}
