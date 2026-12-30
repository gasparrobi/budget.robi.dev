import { DATA, INK } from '../../lib/colors';
import { formatMonth, formatMonthShort } from '../../lib/format';

export const monthlyChart = (rows) => ({
  title: 'Havi kiadás',
  points: rows.map((row) => ({
    id: row.month,
    label: formatMonthShort(row.month),
    title: formatMonth(row.month),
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
  compare: (index) => ({
    now: rows[index].expense,
    before: rows[index - 1]?.expense,
    text: 'az előző hónaphoz képest',
  }),
});
