const forint = new Intl.NumberFormat('hu-HU', {
  style: 'currency',
  currency: 'HUF',
  maximumFractionDigits: 0,
});
const percent = new Intl.NumberFormat('hu-HU', {
  style: 'percent',
  maximumFractionDigits: 0,
});
const compact = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 1 });

export const HIDDEN = '••• Ft';

export const formatFt = (value) => forint.format(value);
export const formatPercent = (value) => percent.format(value);

// Short axis labels: 250 E = 250 thousand, 1,5 M = 1.5 million.
export const formatShort = (value) => {
  if (value >= 1000000) return `${compact.format(value / 1000000)} M`;
  return value >= 1000 ? `${compact.format(value / 1000)} E` : compact.format(value);
};

const toDate = (month) => {
  const [year, number] = month.split('-').map(Number);
  return new Date(year, number - 1, 1);
};
export const formatMonth = (month) =>
  toDate(month).toLocaleDateString('hu-HU', { year: 'numeric', month: 'long' });
export const formatMonthShort = (month) =>
  toDate(month).toLocaleDateString('hu-HU', { month: 'short' }).replace('.', '');
export const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('hu-HU', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
