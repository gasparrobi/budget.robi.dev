import { formatMonth, formatMonthShort } from '../../lib/format';

export const monthlyChart = (rows) => ({
  title: 'Bevétel és kiadás havonta',
  points: rows.map((row) => ({
    id: row.month,
    label: formatMonthShort(row.month),
    title: formatMonth(row.month),
  })),
  series: [
    {
      id: 'out',
      name: 'Kiadás',
      kind: 'column',
      color: '#0067c8',
      values: rows.map((row) => row.expense),
    },
    {
      id: 'in',
      name: 'Bevétel',
      kind: 'line',
      color: '#0a0b0f',
      values: rows.map((row) => row.income),
    },
  ],
});
