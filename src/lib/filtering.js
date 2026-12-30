import { monthOf } from './stats.js';

export const NO_FILTERS = {
  query: '',
  direction: '',
  categories: [],
  state: '',
  from: '',
  to: '',
  min: null,
  max: null,
};

const lower = (text) => text.toLocaleLowerCase('hu');

// Deleted transactions only show when they are asked for.
const STATES = {
  '': (tx) => !tx.removed,
  counted: (tx) => !tx.removed && !tx.excluded,
  excluded: (tx) => !tx.removed && tx.excluded,
  moved: (tx) => !tx.removed && tx.category !== tx.bankCategory,
  removed: (tx) => tx.removed,
};

// Every word of the search has to appear in the partner or the category.
export const filterTransactions = (transactions, filters, period = 'all') => {
  const { query, direction, categories, state, from, to, min, max } = {
    ...NO_FILTERS,
    ...filters,
  };
  const words = lower(query).split(/\s+/).filter(Boolean);
  return transactions.filter((tx) => {
    const text = lower(`${tx.partner} ${tx.category}`);
    return (
      STATES[state](tx) &&
      (period === 'all' || monthOf(tx) === period) &&
      (!direction || tx.direction === direction) &&
      (!categories.length || categories.includes(tx.category)) &&
      (!from || tx.date >= from) &&
      (!to || tx.date <= to) &&
      (min === null || tx.amount >= min) &&
      (max === null || tx.amount <= max) &&
      words.every((word) => text.includes(word))
    );
  });
};

const COMPARE = {
  date: (a, b) => a.date.localeCompare(b.date),
  partner: (a, b) => a.partner.localeCompare(b.partner, 'hu'),
  category: (a, b) => a.category.localeCompare(b.category, 'hu'),
  amount: (a, b) => a.amount - b.amount,
};

// Equal rows keep the newest first, whichever way the column is sorted.
export const sortTransactions = (transactions, { by, down }) =>
  [...transactions].sort(
    (a, b) => (down ? -1 : 1) * COMPARE[by](a, b) || COMPARE.date(b, a)
  );

export const countFilters = (filters) =>
  Object.entries(NO_FILTERS).filter(([key, empty]) =>
    Array.isArray(empty) ? filters[key].length : filters[key] !== empty
  ).length;
