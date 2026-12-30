import { toDay } from './days.js';
import { plain } from './rules.js';

// Days between the two sides of a transfer. The arrival can be booked a day earlier.
const EARLIEST = -1;
const LATEST = 3;
// Small sums often match by chance, so between two different partners they do not count.
const SMALLEST = 5000;

const bare = (text) => plain(text).normalize('NFD').replace(/\p{M}/gu, '');
const FEE = /\b(dij|jutalek)/;
const CARD =
  /hitelkart.*(torleszt|befizet|feltolt|rendez)|(torleszt|befizet|feltolt|rendez).*hitelkart/;
const OWN = /sajat (bank)?szaml|szamlak kozott|szamlaatvezet|\batvezet|\bmegtakarit/;

const kindByName = (tx) => {
  const text = bare(`${tx.partner} ${tx.bankCategory ?? tx.category}`);
  if (FEE.test(text)) return null;
  if (CARD.test(text)) return 'card';
  return OWN.test(text) ? 'name' : null;
};

// Matches money that left with the same amount arriving within a few days, nearest first.
const findPairs = (transactions) => {
  const arrivals = new Map();
  transactions.forEach((tx) => {
    if (tx.direction !== 'in') return;
    arrivals.set(tx.amount, [...(arrivals.get(tx.amount) ?? []), tx]);
  });
  const options = transactions
    .filter((tx) => tx.direction === 'out')
    .flatMap((out) =>
      (arrivals.get(out.amount) ?? []).flatMap((back) => {
        const days = toDay(back.date) - toDay(out.date);
        const same = plain(out.partner) === plain(back.partner);
        const named = kindByName(out) || kindByName(back);
        if (days < EARLIEST || days > LATEST) return [];
        if (!same && !named && out.amount < SMALLEST) return [];
        return [{ out, back, same, rank: Math.abs(days) + (same || named ? 0 : 10) }];
      })
    )
    .sort((a, b) => a.rank - b.rank);
  const used = new Set();
  return options.filter(({ out, back }) => {
    if (used.has(out.id) || used.has(back.id)) return false;
    used.add(out.id).add(back.id);
    return true;
  });
};

// Groups of transactions that look like money moved between the user's own accounts. They
// are only suggestions: nothing is left out of the totals until the user says so.
export const findTransfers = (transactions) => {
  const groups = new Map();
  const add = (key, kind, partners, items) => {
    const group = groups.get(key) ?? { key, kind, partners, transactions: [] };
    group.transactions.push(...items);
    groups.set(key, group);
  };
  const paired = new Set();
  findPairs(transactions).forEach(({ out, back, same }) => {
    paired.add(out.id).add(back.id);
    add(
      `pair|${plain(out.partner)}|${plain(back.partner)}`,
      same ? 'back' : 'pair',
      same ? [out.partner] : [out.partner, back.partner],
      [out, back]
    );
  });
  transactions.forEach((tx) => {
    const kind = !paired.has(tx.id) && kindByName(tx);
    if (kind) add(`${kind}|${plain(tx.partner)}`, kind, [tx.partner], [tx]);
  });
  return [...groups.values()]
    .map((group) => ({
      ...group,
      transactions: group.transactions.sort((a, b) => b.date.localeCompare(a.date)),
      amount: Math.max(
        ...['in', 'out'].map((direction) =>
          group.transactions
            .filter((tx) => tx.direction === direction)
            .reduce((sum, tx) => sum + tx.amount, 0)
        )
      ),
    }))
    .sort((a, b) => b.amount - a.amount);
};

// Leaves out what the user confirmed as own transfers, in later imports too. `answers` maps
// a group's key to 'own' or 'not'. A choice made for a single transaction wins over it.
export const applyTransfers = (transactions, edits = {}, answers = {}) => {
  const groups = findTransfers(transactions.filter((tx) => !tx.removed));
  const own = new Set(
    groups
      .filter((group) => answers[group.key] === 'own')
      .flatMap((group) => group.transactions.map((tx) => tx.id))
  );
  const all = transactions.map((tx) =>
    own.has(tx.id) && edits[tx.id]?.excluded === undefined
      ? { ...tx, excluded: true }
      : tx
  );
  const counts = new Set(all.filter((tx) => !tx.excluded).map((tx) => tx.id));
  return {
    all,
    transfers: {
      // Nothing to ask about a group the user already left out by hand.
      open: groups.filter(
        (group) =>
          !answers[group.key] && group.transactions.some((tx) => counts.has(tx.id))
      ),
      own: groups.filter((group) => answers[group.key] === 'own'),
      not: groups.filter((group) => answers[group.key] === 'not'),
    },
  };
};
