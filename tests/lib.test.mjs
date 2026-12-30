import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ImportError,
  mergeImport,
  removeImport,
  rowsToTransactions,
} from '../src/lib/importing.js';
import * as stats from '../src/lib/stats.js';
import {
  NO_FILTERS,
  countFilters,
  filterTransactions,
  sortTransactions,
} from '../src/lib/filtering.js';
import { putRule, ruleFinder } from '../src/lib/rules.js';
import { findRecurring } from '../src/lib/recurring.js';
import { parseBackup, toBackup } from '../src/lib/backup.js';
import { toSheet } from '../src/lib/exporting.js';
import { demoState } from '../src/lib/demo.js';
import { clear, emptyState, load, save } from '../src/lib/storage.js';

const row = (date, amount, category = 'Bevásárlás', partner = 'Bolt') => ({
  'Tranzakció dátuma': date,
  'Bejövő/Kimenő': amount < 0 ? 'Kimenő' : 'Bejövő',
  Összeg: amount,
  'Költési kategória': category,
  'Partner neve': partner,
});
const fakeStore = (data = {}) => ({
  data,
  getItem: (k) => data[k] ?? null,
  setItem: (k, v) => void (data[k] = v),
  removeItem: (k) => void delete data[k],
});

test('parses OTP rows, including missing fields and Excel dates', () => {
  const { transactions } = rowsToTransactions([
    row('2026-01-05 10:22:01', -1500),
    row(46027, -200, undefined, undefined),
    {
      ...row('2026.01.07.', -1),
      Összeg: '-1 234,50',
      'Költési kategória': '',
      'Partner neve': null,
    },
    row('nem dátum', -5),
  ]);
  assert.deepEqual(
    transactions.map((t) => [t.date, t.amount, t.direction]),
    [
      ['2026-01-05', 1500, 'out'],
      ['2026-01-05', 200, 'out'],
      ['2026-01-07', 1234.5, 'out'],
    ]
  );
  assert.equal(transactions[2].category, 'Nincs kategória');
  assert.equal(transactions[2].partner, 'Ismeretlen partner');
});

test('rejects unknown and empty files', () => {
  assert.throws(() => rowsToTransactions([{ a: 1 }]), ImportError);
  assert.throws(() => rowsToTransactions([]), ImportError);
});

test('overlapping imports merge, identical purchases in one file both count', () => {
  const january = [row('2026-01-05', -500), row('2026-01-05', -500)];
  const first = mergeImport(emptyState(), { name: 'a', ...rowsToTransactions(january) });
  assert.equal(first.added, 2);
  const second = mergeImport(first.state, {
    name: 'b',
    ...rowsToTransactions([...january, row('2026-02-01', -900)]),
  });
  assert.deepEqual([second.added, second.skipped], [1, 2]);
  assert.equal(stats.totals(second.state.transactions).expense, 1900);
  const [a, b] = second.state.imports;
  assert.equal(removeImport(second.state, a.id).transactions.length, 3);
  assert.equal(removeImport(second.state, b.id).transactions.length, 2);
});

test('edits recategorise and exclude without touching the bank data', () => {
  const { transactions } = rowsToTransactions([
    row('2026-01-05', -500),
    row('2026-01-06', -100),
  ]);
  const [a, b] = transactions;
  const edited = stats.applyEdits(transactions, {
    [a.id]: { category: 'Kocsi' },
    [b.id]: { excluded: true },
  });
  assert.equal(edited[0].bankCategory, 'Bevásárlás');
  assert.deepEqual(stats.groupExpenses(stats.counted(edited), 'category'), [
    { name: 'Kocsi', amount: 500, count: 1, share: 1 },
  ]);
});

test('months fill gaps across a year boundary', () => {
  assert.deepEqual(stats.listMonths([{ date: '2025-11-02' }, { date: '2026-02-01' }]), [
    '2025-11',
    '2025-12',
    '2026-01',
    '2026-02',
  ]);
});

test('limit statuses at the boundaries', () => {
  assert.deepEqual(
    [89, 90, 100, 101].map((s) => stats.limitStatus(s, 100)),
    ['ok', 'near', 'near', 'over']
  );
});

test('goal plan handles deadline, overdue and finished goals', () => {
  const today = new Date(2026, 11, 29);
  const goal = { target: 100, saved: 10, deadline: '2027-02' };
  assert.deepEqual(stats.goalPlan(goal, today), { left: 90, months: 3, perMonth: 30 });
  assert.equal(stats.goalPlan({ ...goal, deadline: '2026-01' }, today).perMonth, null);
  assert.equal(stats.goalPlan({ ...goal, saved: 200 }, today).left, 0);
});

test('storage converts legacy data, round-trips, and clears everything', () => {
  const store = fakeStore({
    otp: JSON.stringify([row('2026-01-05', -500)]),
    otpFileName: 'r.xlsx',
  });
  const state = load(store);
  assert.equal(state.imports[0].name, 'r.xlsx');
  assert.equal(save(state, store), true);
  assert.deepEqual(load(store), state);
  clear(store);
  assert.deepEqual(store.data, {});
  assert.equal(load(fakeStore({ 'budget.v1': '{broken' })), null);
  assert.equal(
    save(state, {
      setItem: () => {
        throw new Error('full');
      },
    }),
    false
  );
});

test('demo data covers twelve complete months', () => {
  const state = demoState(new Date(2026, 11, 29));
  const months = stats.listMonths(state.transactions);
  assert.deepEqual([months.length, months[0], months[11]], [12, '2025-12', '2026-11']);
  assert.equal(stats.totals(state.transactions).income, 6523000);
  assert.deepEqual(
    stats
      .groupExpenses(state.transactions, 'category')
      .slice(0, 4)
      .map((g) => g.name),
    ['Lakás', 'Vendéglátás', 'Bevásárlás', 'Kocsi']
  );
  assert.deepEqual(demoState(new Date(2026, 11, 29)), state);
});

test('a removed transaction leaves the totals and stays removed after a new import', () => {
  const rows = [row('2026-01-05', -500), row('2026-01-06', -100)];
  const first = mergeImport(emptyState(), { name: 'a', ...rowsToTransactions(rows) });
  const edits = { [first.state.transactions[0].id]: { removed: true } };
  const again = mergeImport(
    { ...first.state, edits },
    { name: 'b', ...rowsToTransactions(rows) }
  );
  const all = stats.applyEdits(again.state.transactions, again.state.edits);
  assert.equal(again.added, 0);
  assert.equal(stats.totals(stats.counted(all)).expense, 100);
  assert.equal(filterTransactions(all, NO_FILTERS).length, 1);
  assert.equal(filterTransactions(all, { state: 'removed' }).length, 1);
});

test('filters combine, and sorting keeps equal rows newest first', () => {
  const { transactions } = rowsToTransactions([
    row('2026-01-05', -500, 'Bevásárlás', 'Lidl Budapest'),
    row('2026-01-09', -500, 'Vendéglátás', 'Étterem'),
    row('2026-02-01', -900, 'Bevásárlás', 'Spar'),
    row('2026-02-02', 7000, 'Munkabér', 'Cég'),
  ]);
  const [lidl, etterem] = transactions;
  const all = stats.applyEdits(transactions, {
    [lidl.id]: { category: 'Kocsi' },
    [etterem.id]: { excluded: true },
  });
  const partners = (filters, period) =>
    filterTransactions(all, filters, period).map((tx) => tx.partner);
  assert.deepEqual(partners({ query: 'buda LIDL' }), ['Lidl Budapest']);
  assert.deepEqual(partners({ query: 'ÉTTEREM' }), ['Étterem']);
  assert.deepEqual(partners({ categories: ['Kocsi', 'Munkabér'] }), [
    'Lidl Budapest',
    'Cég',
  ]);
  assert.deepEqual(partners({ state: 'moved' }), ['Lidl Budapest']);
  assert.deepEqual(partners({ state: 'excluded' }), ['Étterem']);
  assert.deepEqual(partners({ direction: 'out', min: 600 }), ['Spar']);
  assert.deepEqual(partners({ from: '2026-01-09', to: '2026-02-01' }), [
    'Étterem',
    'Spar',
  ]);
  assert.deepEqual(partners({ max: 500 }, '2026-01'), ['Lidl Budapest', 'Étterem']);
  assert.deepEqual(
    sortTransactions(all, { by: 'amount', down: false }).map((tx) => tx.partner),
    ['Étterem', 'Lidl Budapest', 'Spar', 'Cég']
  );
  assert.equal(countFilters(NO_FILTERS), 0);
  assert.equal(countFilters({ ...NO_FILTERS, min: 0, categories: ['Kocsi'] }), 2);
});

test('rules sort old and new transactions, but never what the user sorted', () => {
  const { transactions } = rowsToTransactions([
    row('2026-01-05', -500, 'Egyéb', 'LIDL  Budapest 12'),
    row('2026-01-06', -100, 'Egyéb', 'Lidl Pécs'),
    row('2026-01-07', 300, 'Egyéb', 'Lidl Pécs'),
    row('2026-01-08', -50, 'Egyéb', 'Spar'),
  ]);
  const rules = [
    { text: 'lidl', direction: 'out', category: 'Bevásárlás' },
    { text: 'Lidl Pécs', direction: '', category: 'Utazás' },
  ];
  const sorted = stats.applyEdits(transactions, {}, rules);
  const names = (list) => list.map((tx) => tx.category);
  assert.deepEqual(names(sorted), ['Bevásárlás', 'Utazás', 'Utazás', 'Egyéb']);
  assert.equal(sorted[0].bankCategory, 'Egyéb');
  const edits = { [transactions[0].id]: { category: 'Ajándék' } };
  assert.equal(stats.applyEdits(transactions, edits, rules)[0].category, 'Ajándék');
  // Applying again to an already sorted list starts from the bank's category.
  assert.deepEqual(names(stats.applyEdits(sorted, {}, [])), Array(4).fill('Egyéb'));
  assert.equal(
    ruleFinder([{ text: '  ', direction: '', category: 'X' }])(sorted[0]),
    undefined
  );
});

test('a rule with the same text and direction replaces the old one', () => {
  const first = putRule([], { text: ' Lidl ', direction: 'out', category: 'A' });
  const second = putRule(first, { text: 'LIDL', direction: 'out', category: 'B' });
  assert.deepEqual(second, [{ text: 'LIDL', direction: 'out', category: 'B' }]);
  assert.equal(putRule(second, { text: 'LIDL', direction: '', category: 'C' }).length, 2);
  assert.deepEqual(load(fakeStore({ 'budget.v1': '{"limits":{}}' })).rules, []);
});

const pay = (partner, amount, ...dates) =>
  dates.map((date) => ({ date, partner, amount, direction: 'out', category: 'X' }));
const until = pay('Vége', 1, '2026-06-30');

test('finds fixed and changing monthly bills, with a price rise', () => {
  const found = findRecurring([
    ...pay('Stream', 3990, '2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30'),
    ...pay('STREAM', 4990, '2026-05-31', '2026-06-30'),
    ...[21000, 34000, 25000, 30000, 28000, 24000].flatMap((amount, index) =>
      pay('Áram', amount, `2026-0${index + 1}-12`)
    ),
    ...until,
  ]);
  assert.deepEqual(
    found.map((item) => [item.partner, item.rhythm, item.fixed, item.stopped]),
    [
      ['Áram', 'month', false, false],
      ['STREAM', 'month', true, false],
    ]
  );
  assert.equal(found[0].perMonth, 27000);
  assert.equal(found[0].change, null);
  assert.deepEqual(found[1].change, { from: 3990, since: '2026-05-31' });
  assert.equal(found[1].next, '2026-07-30');
});

test('tells stopped, new, quarterly and yearly payments apart', () => {
  const found = findRecurring([
    ...pay('Régi', 1000, '2026-01-10', '2026-02-10', '2026-03-10'),
    ...pay('Új', 2000, '2026-04-05', '2026-05-05', '2026-06-05'),
    ...pay('Negyedéves', 9000, '2025-12-15', '2026-03-15', '2026-06-15'),
    ...pay('Éves', 12000, '2025-06-20', '2026-06-20'),
    ...until,
  ]);
  const by = Object.fromEntries(found.map((item) => [item.partner, item]));
  assert.equal(by['Régi'].stopped, true);
  assert.deepEqual([by['Új'].isNew, by['Új'].stopped], [true, false]);
  assert.deepEqual(
    [by['Negyedéves'].rhythm, by['Negyedéves'].perMonth],
    ['quarter', 3000]
  );
  assert.deepEqual([by['Éves'].rhythm, by['Éves'].perMonth], ['year', 1000]);
});

test('separates two subscriptions of one partner and ignores plain shopping', () => {
  const months = ['01', '02', '03', '04', '05', '06'];
  const found = findRecurring([
    ...months.flatMap((m) => pay('Áruház', 1290, `2026-${m}-03`)),
    ...months.flatMap((m) => pay('Áruház', 3990, `2026-${m}-17`)),
    ...pay('Bolt', 4100, '2026-01-03', '2026-02-20', '2026-06-01'),
    ...[
      '2026-05-02',
      '2026-05-09',
      '2026-05-16',
      '2026-05-23',
      '2026-05-30',
      '2026-06-06',
    ].flatMap((date, index) => pay('Piac', 3000 + index * 700, date)),
    ...until,
  ]);
  assert.deepEqual(
    found.map((item) => [item.partner, item.amount]),
    [
      ['Áruház', 3990],
      ['Áruház', 1290],
    ]
  );
  assert.deepEqual(findRecurring([]), []);
});

test('demo data has exactly its five bills', () => {
  const found = findRecurring(demoState(new Date(2026, 11, 29)).transactions);
  assert.deepEqual(
    found.map((item) => item.partner),
    ['Albérlet', 'MVM', 'Közös költség', 'Internet', 'Biztosítás']
  );
  assert.equal(found[3].change.from, 5990);
});

test('a backup gives back the same data and refuses damaged files', () => {
  const { state } = mergeImport(emptyState(), {
    name: 'a.xlsx',
    ...rowsToTransactions([row('2026-01-05', -500, 'Egyéb', 'Lidl')]),
  });
  const full = {
    ...state,
    edits: { [state.transactions[0].id]: { category: 'X', removed: true } },
    limits: { X: 1000 },
    goals: [{ id: 'g', name: 'Út', target: 10, saved: 0, deadline: null }],
    rules: [{ text: 'lidl', direction: '', category: 'X' }],
    ignored: ['lidl'],
  };
  assert.deepEqual(parseBackup(toBackup(full)).state, full);

  const older = JSON.parse(toBackup(full));
  delete older.state.rules;
  delete older.state.ignored;
  assert.deepEqual(parseBackup(JSON.stringify(older)).state.rules, []);

  const broken = (change) => {
    const file = JSON.parse(toBackup(full));
    change(file);
    return () => parseBackup(JSON.stringify(file));
  };
  assert.throws(() => parseBackup('nem json'), /nem a Budget/);
  assert.throws(() => parseBackup('null'), /nem a Budget/);
  assert.throws(
    broken((file) => (file.version = 2)),
    /másik változat/
  );
  [
    (file) => (file.state = null),
    (file) => (file.savedAt = 'x'),
    (file) => (file.state.transactions[0].date = '2026-02-31'),
    (file) => (file.state.transactions[0].amount = '500'),
    (file) => (file.state.transactions[0].importIds = ['más']),
    (file) => file.state.transactions.push(file.state.transactions[0]),
    (file) => (file.state.edits = []),
    (file) => (file.state.limits.X = null),
    (file) => (file.state.goals[0].target = 0),
    (file) => (file.state.rules[0].text = null),
  ].forEach((change) => assert.throws(broken(change), /sérült/));
});

test('the Excel file has real dates, signed amounts and no formulas', async () => {
  const xlsx = (await import('xlsx')).default;
  const { transactions } = rowsToTransactions([
    row('2026-01-05', -500, 'Egyéb', '=1+1'),
    row('2026-01-06', 900, 'Egyéb', 'Bér'),
  ]);
  const book = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(book, toSheet(xlsx, stats.applyEdits(transactions)), 'T');
  const back = xlsx.read(xlsx.write(book, { type: 'buffer', bookType: 'xlsx' }), {
    cellNF: true,
  }).Sheets.T;
  assert.equal(xlsx.SSF.format('yyyy-mm-dd', back.A2.v), '2026-01-05');
  assert.deepEqual([back.E2.v, back.E3.v], [-500, 900]);
  assert.deepEqual([back.B2.t, back.B2.v, back.B2.f], ['s', '=1+1', undefined]);
});
