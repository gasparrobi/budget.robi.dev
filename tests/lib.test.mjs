import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ImportError,
  mergeImport,
  removeImport,
  rowsToTransactions,
} from '../src/lib/importing.js';
import * as stats from '../src/lib/stats.js';
import { DEMO_EXAMPLES, DEMO_LIMITS, demoState } from '../src/lib/demo.js';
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

test('demo data covers twelve complete months and matches the landing page', () => {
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

test('the purchases on the landing page map are in the latest demo month', () => {
  const { transactions } = demoState(new Date(2026, 11, 29));
  assert.deepEqual(Object.keys(DEMO_EXAMPLES), Object.keys(DEMO_LIMITS));
  Object.entries(DEMO_EXAMPLES).forEach(([category, purchases]) =>
    purchases.forEach(([partner, amount]) =>
      assert.ok(
        transactions.some(
          (tx) =>
            tx.date.startsWith('2026-11') &&
            tx.category === category &&
            tx.partner === partner &&
            tx.amount === amount
        ),
        `${partner} ${amount}`
      )
    )
  );
});
