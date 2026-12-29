import { groupExpenses } from './stats.js';

// The four route colours, in the order the landing page draws them.
export const ROUTES = ['#08984a', '#0067c8', '#e8262c', '#f8c808'];
export const OTHER = '#98a1ad';

// The four largest categories of the whole data set get a route colour. Using all
// data, not the current filter, keeps a category's colour the same in every view.
export const categoryColors = (transactions) => {
  const colors = new Map(
    groupExpenses(transactions, 'category')
      .slice(0, ROUTES.length)
      .map((group, index) => [group.name, ROUTES[index]])
  );
  return (category) => colors.get(category) ?? OTHER;
};
