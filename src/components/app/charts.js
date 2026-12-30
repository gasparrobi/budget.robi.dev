import { DATA, INK } from '../../lib/colors';
import { formatMonth, formatMonthShort } from '../../lib/format';

export const SAME_DAYS = 'az előző hónap azonos napjaihoz képest';

// `unfinished` holds what the last, incomplete month is compared with.
export const monthlyChart = (rows, unfinished = null) => ({
  title: 'Havi kiadás',
  points: rows.map((row) => ({
    id: row.month,
    label: formatMonthShort(row.month),
    title:
      row.month === unfinished?.month
        ? `${formatMonth(row.month)}, eddig`
        : formatMonth(row.month),
  })),
  series: [
    {
      id: 'out',
      name: 'Kiadás',
      kind: 'area',
      color: DATA,
      values: rows.map((row) => row.expense),
    },
    {
      id: 'in',
      name: 'Bevétel',
      kind: 'line',
      color: INK,
      values: rows.map((row) => row.income),
    },
  ],
  compare: (index) =>
    rows[index].month === unfinished?.month
      ? { now: rows[index].expense, before: unfinished.before, text: SAME_DAYS }
      : {
          now: rows[index].expense,
          before: rows[index - 1]?.expense,
          text: 'az előző hónaphoz képest',
        },
});
