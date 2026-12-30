import { groupExpenses } from './stats.js';

// Indigo, pink, green and sky. Checked together for colour-blind readers, so change them
// as a set.
export const PALETTE = ['#635bdd', '#e86a9b', '#66bd42', '#4aaee0'];
export const OTHER = '#9298a3';
// The colour for a chart that shows only one thing.
export const DATA = PALETTE[0];
export const INK = '#08080c';

// The four largest categories of the whole data set get a colour. Using all
// data, not the current filter, keeps a category's colour the same in every view.
export const categoryColors = (transactions) => {
  const colors = new Map(
    groupExpenses(transactions, 'category')
      .slice(0, PALETTE.length)
      .map((group, index) => [group.name, PALETTE[index]])
  );
  return (category) => colors.get(category) ?? OTHER;
};
