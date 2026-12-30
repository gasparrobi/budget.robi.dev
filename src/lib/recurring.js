import { plain } from './rules.js';

const DAY = 86400000;
const toDay = (date) => Date.parse(`${date}T00:00:00Z`) / DAY;
const toDate = (day) => new Date(day * DAY).toISOString().slice(0, 10);

// `gap` is the accepted number of days between two payments, `late` how many days a payment
// may be overdue before it counts as stopped, `perMonth` the share that falls on one month.
export const RHYTHMS = {
  week: { gap: [6, 8], need: 6, late: 7, perMonth: 52 / 12 },
  month: { gap: [25, 36], need: 3, late: 12, perMonth: 1, months: 1 },
  quarter: { gap: [80, 100], need: 3, late: 20, perMonth: 1 / 3, months: 3 },
  year: { gap: [358, 373], need: 2, late: 30, perMonth: 1 / 12, months: 12 },
};

// The same day in a later month, or that month's last day.
const addMonths = (date, count) => {
  const [year, month, day] = date.split('-').map(Number);
  const last = new Date(Date.UTC(year, month - 1 + count + 1, 0)).getUTCDate();
  return toDate(Date.UTC(year, month - 1 + count, Math.min(day, last)) / DAY);
};

const same = (a, b) => Math.abs(a - b) <= Math.max(a, b) * 0.01;

// Neighbouring payments of the same amount, so a price change starts a new run.
const toRuns = (payments) =>
  payments.reduce((runs, tx) => {
    const last = runs[runs.length - 1];
    if (last && same(last.amount, tx.amount)) last.amount = tx.amount;
    else runs.push({ amount: tx.amount, since: tx.date });
    return runs;
  }, []);

// Finds the rhythm of payments in date order, or nothing.
const read = (payments) => {
  if (payments.length < 2) return null;
  const gaps = payments
    .slice(1)
    .map((tx, index) => toDay(tx.date) - toDay(payments[index].date));
  const runs = toRuns(payments);
  const fixed = runs.length <= Math.max(2, Math.ceil(payments.length / 4));
  const found = Object.entries(RHYTHMS).find(([id, { gap, need }]) => {
    const regular = gaps.filter((days) => days >= gap[0] && days <= gap[1]).length;
    // A bill that changes every time has only its dates to go by, so it may not skip one.
    if (regular / gaps.length < (fixed ? 0.8 : 1)) return false;
    // Weekly shopping is a habit, not a bill, and two payments a year apart prove little.
    // There the amount has to hold still as well.
    if (id === 'week') return fixed && payments.length >= need;
    if (id === 'year') {
      const [low, high] = [...payments].map((tx) => tx.amount).sort((a, b) => a - b);
      return payments.length > need || high <= low * 1.2;
    }
    return payments.length >= (fixed ? need : need + 1);
  });
  return found && { rhythm: found[0], fixed, runs };
};

const groupBy = (list, keyOf) => {
  const groups = new Map();
  list.forEach((item) => {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  });
  return [...groups];
};

// Which of the found payments count, by what the user said about them.
export const splitRecurring = (found, ignored = []) => ({
  active: found.filter((item) => !ignored.includes(item.key) && !item.stopped),
  stopped: found.filter((item) => !ignored.includes(item.key) && item.stopped),
  hidden: found.filter((item) => ignored.includes(item.key)),
});

// Subscriptions, bills and other payments that come back in a steady rhythm. Everything is
// judged at the last day of the data, not today, because statements arrive late.
export const findRecurring = (transactions) => {
  if (!transactions.length) return [];
  const dates = transactions.map((tx) => tx.date).sort();
  const start = toDay(dates[0]);
  const end = toDay(dates[dates.length - 1]);

  const describe = (key, payments) => {
    const result = read(payments);
    if (!result) return null;
    const { rhythm, fixed, runs } = result;
    const { months, late, perMonth } = RHYTHMS[rhythm];
    const first = payments[0];
    const last = payments[payments.length - 1];
    const recent = payments.slice(-6);
    const amount = fixed
      ? last.amount
      : recent.reduce((sum, tx) => sum + tx.amount, 0) / recent.length;
    const next = months ? addMonths(last.date, months) : toDate(toDay(last.date) + 7);
    const before = fixed ? runs[runs.length - 2] : undefined;
    return {
      key,
      partner: last.partner,
      category: last.category,
      rhythm,
      fixed,
      amount,
      perMonth: amount * perMonth,
      next,
      first: first.date,
      stopped: end > toDay(next) + late,
      isNew: toDay(first.date) > start + 45 && toDay(first.date) >= end - 130,
      change: before ? { from: before.amount, since: runs[runs.length - 1].since } : null,
      payments: [...payments].reverse(),
    };
  };

  return groupBy(
    transactions
      .filter((tx) => tx.direction === 'out')
      .sort((a, b) => a.date.localeCompare(b.date)),
    (tx) => plain(tx.partner)
  )
    .flatMap(([partner, payments]) => {
      const whole = describe(partner, payments);
      if (whole) return [whole];
      // One partner can sell several things, so each exact amount is tried by itself.
      return groupBy(payments, (tx) => tx.amount)
        .filter(([, list]) => list.length >= 3)
        .map(([amount, list]) => describe(`${partner}|${amount}`, list))
        .filter(Boolean);
    })
    .sort((a, b) => b.perMonth - a.perMonth);
};
