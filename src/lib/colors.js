import { groupExpenses } from './stats.js';

// Indigo, pink, green and sky. Checked together for colour-blind readers, so change them
// as a set.
export const PALETTE = ['#635bdd', '#e86a9b', '#66bd42', '#4aaee0'];
export const OTHER = '#9298a3';
// The colour for a chart that shows only one thing.
export const DATA = PALETTE[0];
export const INK = '#08080c';

// The colours a user can choose from. The palette comes first, so it stays recognisable.
export const COLORS = [...PALETTE, '#a57c13', '#007a55', '#881d83', '#b7291b'];

// The four largest categories of the whole data set get a colour, and so does every one the
// user chose a colour for. Using all data, not the current filter, keeps a category's colour
// the same in every view. A category gives up its own colour only when the user gave that
// to another one.
export const categoryColors = (transactions, styles = {}) => {
  const colors = new Map(
    Object.entries(styles).flatMap(([name, { color }]) => (color ? [[name, color]] : []))
  );
  const taken = new Set(colors.values());
  const waiting = [];
  groupExpenses(transactions, 'category')
    .slice(0, PALETTE.length)
    .forEach(({ name }, index) => {
      if (colors.has(name)) return;
      if (taken.has(PALETTE[index])) waiting.push(name);
      else colors.set(name, PALETTE[index]);
    });
  const used = new Set(colors.values());
  const free = PALETTE.filter((color) => !used.has(color));
  waiting.slice(0, free.length).forEach((name, index) => colors.set(name, free[index]));
  return (category) => colors.get(category) ?? OTHER;
};
