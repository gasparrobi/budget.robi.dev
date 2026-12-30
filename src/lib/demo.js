import { withIds } from './importing.js';
import { emptyState } from './storage.js';

// Fictional data. A fixed seed keeps it the same on every visit.
const random = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

// [category, partners, purchases per month, smallest, largest]
const HABITS = [
  ['Vendéglátás', ['Wolt', 'Sarki Kávézó', 'Menza Bisztró', 'Pékség'], 13, 1400, 7600],
  ['Bevásárlás', ['Spar', 'Lidl', 'Aldi', 'Piac'], 8, 2200, 10400],
  ['Kocsi', ['MOL', 'OMV', 'Autópálya-matrica'], 3, 6500, 21000],
  ['Szórakozás', ['Netflix', 'Cinema City', 'Jegy.hu'], 2, 2900, 9800],
  ['Ruházat', ['Zara', 'Decathlon'], 1, 6900, 27000],
  ['Egészség', ['Gyógyszertár', 'Fogászat'], 1, 1900, 9500],
  ['Utazás', ['MÁV', 'BKK'], 2, 1800, 9450],
];

const LIMITS = {
  Lakás: 125000,
  Vendéglátás: 60000,
  Bevásárlás: 55000,
  Kocsi: 45000,
};

const HOUSING = [
  ['Albérlet', 98000],
  ['Közös költség', 12500],
  ['Biztosítás', 4500],
];

const roundTo = (value, step) => Math.round(value / step) * step;

// Twelve complete months. With `running`, the app also gets the days of this month so far and
// a transfer between own accounts, so the forecast and the suggestions have something to show.
export const demoState = (today = new Date(), { running = false } = {}) => {
  const next = random(20260104);
  const between = (min, max) => min + next() * (max - min);
  const pick = (list) => list[Math.floor(next() * list.length)];
  const transactions = [];

  // In the first week the new month would look empty, so it is left out.
  const lastOffset = running && today.getDate() > 7 ? 0 : 1;
  for (let offset = 12; offset >= lastOffset; offset -= 1) {
    const first = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const add = (day, direction, amount, category, partner) => {
      if (offset === 0 && day > today.getDate()) return;
      transactions.push({
        date: [
          first.getFullYear(),
          String(first.getMonth() + 1).padStart(2, '0'),
          String(day).padStart(2, '0'),
        ].join('-'),
        direction,
        amount,
        category,
        partner,
      });
    };

    // 11 × 528 000 plus a bonus month comes to 6 523 000 Ft a year.
    add(5, 'in', offset === 1 ? 715000 : 528000, 'Munkabér', 'Minta Kft.');
    HOUSING.forEach(([partner, amount]) => add(3, 'out', amount, 'Lakás', partner));
    add(12, 'out', roundTo(between(21000, 34000), 10), 'Számlák, rezsi', 'MVM');
    // The price went up four months ago, so the recurring payments have a change to show.
    add(15, 'out', offset > 4 ? 5990 : 6990, 'Számlák, rezsi', 'Internet');
    HABITS.forEach(([category, partners, count, min, max]) => {
      for (let i = 0; i < count; i += 1) {
        add(
          1 + Math.floor(next() * days),
          'out',
          roundTo(between(min, max), 10),
          category,
          pick(partners)
        );
      }
    });
    if (offset % 4 === 1) add(20, 'out', 64900, 'Elektronikai eszköz', 'Alza');
    if (running && offset === 2) {
      add(9, 'out', 150000, 'Átutalás', 'Minta Anna');
      add(10, 'in', 150000, 'Átutalás', 'Minta Anna');
    }
  }

  const deadline = new Date(today.getFullYear(), today.getMonth() + 8, 1);
  return {
    ...emptyState(),
    transactions: withIds(transactions).map((tx) => ({ ...tx, importIds: ['demo'] })),
    limits: { ...LIMITS },
    goals: [
      {
        id: 'demo-goal',
        name: 'Nyári utazás',
        target: 600000,
        saved: 240000,
        deadline: `${deadline.getFullYear()}-${String(deadline.getMonth() + 1).padStart(
          2,
          '0'
        )}`,
      },
    ],
  };
};
