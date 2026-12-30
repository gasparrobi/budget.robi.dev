// Dates are YYYY-MM-DD texts. As day numbers they can be compared without time zones.
const DAY = 86400000;
export const toDay = (date) => Date.parse(`${date}T00:00:00Z`) / DAY;
export const toDate = (day) => new Date(day * DAY).toISOString().slice(0, 10);

// The user's own calendar day.
export const localDate = (now) =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

export const lastDayOf = (month) => {
  const [year, number] = month.split('-').map(Number);
  return toDate(Date.UTC(year, number, 0) / DAY);
};
