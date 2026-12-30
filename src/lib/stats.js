import { renamed } from './categories.js';
import { lastDayOf, localDate, toDay } from './days.js';
import { ruleFinder } from './rules.js';
import { largestPart, validParts } from './splits.js';

const sum = (list) => list.reduce((total, tx) => total + tx.amount, 0);

// Applies the user's corrections. An excluded transaction stays in the list without
// counting; a removed one is gone from the app until it is restored. The bank's row is kept,
// so a later import of the same transaction does not bring it back. A category comes from
// the user's own choice first, then from a partner rule, then from the bank, under the name
// the user gave it. A split transaction stands under its largest part.
export const applyEdits = (transactions, edits = {}, rules = [], names = {}) => {
  const findRule = ruleFinder(rules);
  return transactions.map((tx) => {
    const edit = edits[tx.id];
    const bankCategory = tx.bankCategory ?? tx.category;
    const startCategory = tx.startCategory ?? renamed(names, bankCategory);
    const category = edit?.category ?? findRule(tx)?.category ?? startCategory;
    const parts = validParts(edit?.parts, tx.amount) ? edit.parts : undefined;
    return {
      ...tx,
      bankCategory,
      startCategory,
      category: parts ? largestPart(parts).category : category,
      // After a merge a single part can remain, and that is a plain transaction again.
      parts: parts?.length > 1 ? parts : undefined,
      excluded: edit?.excluded ?? false,
      removed: edit?.removed ?? false,
    };
  });
};

export const counted = (transactions) =>
  transactions.filter((tx) => !tx.excluded && !tx.removed);

export const monthOf = (tx) => tx.date.slice(0, 7);

// Every month between the first and last transaction, so gaps show as zero.
export const listMonths = (transactions) => {
  if (!transactions.length) return [];
  const present = transactions.map(monthOf).sort();
  const months = [];
  let [year, month] = present[0].split('-').map(Number);
  const last = present[present.length - 1];
  for (;;) {
    const key = `${year}-${String(month).padStart(2, '0')}`;
    months.push(key);
    if (key >= last) return months;
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
};

// A quiet end of a month is normal, but more missing days mean a statement that stops early.
const QUIET_DAYS = 5;

// The last month when its data is not complete, with the last day that has data.
export const unfinishedMonth = (transactions, today = new Date()) => {
  if (!transactions.length) return null;
  const last = transactions.reduce((max, tx) => (tx.date > max ? tx.date : max), '');
  const month = last.slice(0, 7);
  const missing = toDay(lastDayOf(month)) - toDay(last);
  const running = month === localDate(today).slice(0, 7);
  return missing > (running ? 0 : QUIET_DAYS) ? { month, day: last.slice(8) } : null;
};

export const previousMonth = (month) => {
  const [year, number] = month.split('-').map(Number);
  return number === 1
    ? `${year - 1}-12`
    : `${year}-${String(number - 1).padStart(2, '0')}`;
};

// What a month is compared with: the month before, or only its same days when the month is
// not complete, because a part against a whole always looks like a fall.
export const monthBefore = (transactions, month, unfinished) => {
  const before = previousMonth(month);
  return transactions.filter(
    (tx) =>
      monthOf(tx) === before &&
      (unfinished?.month !== month || tx.date.slice(8) <= unfinished.day)
  );
};

// The transactions and the number of months that a monthly average is made of.
export const fullMonths = (transactions, months, unfinished) => {
  const full = months.filter((month) => month !== unfinished?.month);
  return {
    count: full.length,
    transactions: transactions.filter((tx) => monthOf(tx) !== unfinished?.month),
  };
};

export const totals = (transactions) => {
  const income = sum(transactions.filter((tx) => tx.direction === 'in'));
  const expense = sum(transactions.filter((tx) => tx.direction === 'out'));
  return { income, expense, balance: income - expense };
};

export const monthly = (transactions, months = listMonths(transactions)) =>
  months.map((month) => ({
    month,
    ...totals(transactions.filter((tx) => monthOf(tx) === month)),
  }));

// Groups expenses by a field, largest first. `share` is a fraction of all expenses.
export const groupExpenses = (transactions, field) => {
  const expenses = transactions.filter((tx) => tx.direction === 'out');
  const all = sum(expenses);
  const groups = new Map();
  expenses.forEach((tx) => {
    const group = groups.get(tx[field]) ?? { name: tx[field], amount: 0, count: 0 };
    group.amount += tx.amount;
    // The parts of one purchase are still one visit to the partner.
    if (field === 'category' || !tx.part) group.count += 1;
    groups.set(tx[field], group);
  });
  return [...groups.values()]
    .map((group) => ({ ...group, share: all ? group.amount / all : 0 }))
    .sort((a, b) => b.amount - a.amount);
};

export const NEAR_LIMIT = 0.9;

export const limitStatus = (spent, limit) => {
  if (spent > limit) return 'over';
  return spent >= limit * NEAR_LIMIT ? 'near' : 'ok';
};

// With a forecast of the same month, each limit also tells where it will end.
export const limitProgress = (transactions, limits, month, forecast = null) => {
  const spent = new Map(
    groupExpenses(
      transactions.filter((tx) => monthOf(tx) === month),
      'category'
    ).map((group) => [group.name, group.amount])
  );
  return Object.entries(limits).map(([category, limit]) => {
    const amount = spent.get(category) ?? 0;
    const expected =
      forecast?.month === month ? forecast.categories[category]?.total ?? 0 : null;
    const status = limitStatus(amount, limit);
    return {
      category,
      limit,
      spent: amount,
      left: limit - amount,
      expected,
      status: status !== 'over' && expected > limit ? 'risk' : status,
    };
  });
};

// Whole months left until a YYYY-MM deadline, counting the current month.
export const goalPlan = (goal, today = new Date()) => {
  const left = Math.max(goal.target - goal.saved, 0);
  if (!goal.deadline || !left) return { left, months: null, perMonth: null };
  const [year, month] = goal.deadline.split('-').map(Number);
  const months = (year - today.getFullYear()) * 12 + (month - 1 - today.getMonth()) + 1;
  return { left, months, perMonth: months > 0 ? Math.ceil(left / months) : null };
};
