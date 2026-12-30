import { ruleFinder } from './rules.js';

const sum = (list) => list.reduce((total, tx) => total + tx.amount, 0);

// Applies the user's corrections. An excluded transaction stays in the list without
// counting; a removed one is gone from the app until it is restored. The bank's row is kept,
// so a later import of the same transaction does not bring it back. A category comes from
// the user's own choice first, then from a partner rule, then from the bank.
export const applyEdits = (transactions, edits = {}, rules = []) => {
  const findRule = ruleFinder(rules);
  return transactions.map((tx) => ({
    ...tx,
    bankCategory: tx.bankCategory ?? tx.category,
    category:
      edits[tx.id]?.category ?? findRule(tx)?.category ?? tx.bankCategory ?? tx.category,
    excluded: edits[tx.id]?.excluded ?? false,
    removed: edits[tx.id]?.removed ?? false,
  }));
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
    group.count += 1;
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
