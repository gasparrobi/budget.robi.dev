import { lastDayOf, toDate, toDay } from './days.js';
import { monthOf } from './stats.js';

const WINDOW = 90; // Days of spending that show what is usual.
const ENOUGH = 14; // Fewer days than this say too little.
const ONE_OFF = 5; // A purchase counts at most this many times the category's middle one.

const middle = (amounts) => {
  const sorted = [...amounts].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
};

const localDate = (now) =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

// The payments of a recurring item that are still to come until the end of the month.
const dueBills = (item, asOf, end) => {
  const bill = { partner: item.partner, category: item.category, amount: item.amount };
  // An overdue one can arrive any day, so it has no date.
  const days = item.next <= asOf ? [null] : [];
  if (item.rhythm === 'week') {
    let day = toDay(item.next);
    while (day <= toDay(asOf)) day += 7;
    for (; day <= toDay(end); day += 7) days.push(toDate(day));
  } else if (item.next > asOf && item.next <= end) {
    days.push(item.next);
  }
  return days.map((date) => ({ ...bill, date }));
};

// Where this month's spending will end: what is spent, plus the bills still to come, plus
// the usual everyday spending for the days left. The count starts at the last day of the
// data. Returns null when the month is over or there is too little to go by.
export const forecastMonth = (
  transactions,
  { active, stopped = [] },
  today = new Date()
) => {
  if (!transactions.length) return null;
  const dates = transactions.map((tx) => tx.date).sort();
  const asOf = dates[dates.length - 1];
  const month = asOf.slice(0, 7);
  const end = lastDayOf(month);
  const daysLeft = toDay(end) - toDay(asOf);
  if (month !== localDate(today).slice(0, 7) || !daysLeft) return null;

  // Months without any data are missing statements, not months without spending.
  const present = new Set(transactions.map(monthOf));
  const start = Math.max(toDay(dates[0]), toDay(asOf) - WINDOW + 1);
  let days = 0;
  for (let day = start; day <= toDay(asOf); day += 1) {
    if (present.has(toDate(day).slice(0, 7))) days += 1;
  }
  if (days < ENOUGH) return null;

  const bills = active
    .flatMap((item) => dueBills(item, asOf, end))
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
  const recurring = new Set(
    [...active, ...stopped].flatMap((item) => item.payments.map((tx) => tx.id))
  );

  const categories = {};
  const at = (name) => {
    categories[name] = categories[name] ?? { spent: 0, bills: 0, everyday: 0, usual: [] };
    return categories[name];
  };
  transactions.forEach((tx) => {
    if (tx.direction !== 'out') return;
    if (monthOf(tx) === month) at(tx.category).spent += tx.amount;
    if (toDay(tx.date) >= start && !recurring.has(tx.id)) {
      at(tx.category).usual.push(tx.amount);
    }
  });
  bills.forEach((bill) => {
    at(bill.category).bills += bill.amount;
  });

  const total = { spent: 0, bills: 0, everyday: 0, total: 0 };
  Object.values(categories).forEach((item) => {
    // One or two purchases are not a habit.
    if (item.usual.length >= 3) {
      const most = middle(item.usual) * ONE_OFF;
      const sum = item.usual.reduce((all, amount) => all + Math.min(amount, most), 0);
      item.everyday = (sum / days) * daysLeft;
    }
    delete item.usual;
    item.total = item.spent + item.bills + item.everyday;
    Object.keys(total).forEach((key) => {
      total[key] += item[key];
    });
  });
  return { month, asOf, daysLeft, bills, categories, total };
};
