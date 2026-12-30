const HEADERS = [
  'Dátum',
  'Partner',
  'Kategória',
  'Kategória a banknál',
  'Összeg (Ft)',
  'Beleszámít',
];

// Excel counts days from 1899-12-30. The day number keeps time zones out of it.
const toDayNumber = (date) => Date.parse(`${date}T00:00:00Z`) / 86400000 + 25569;

// Expenses are negative, so the column can be summed as it is.
export const toSheet = (xlsx, transactions) => {
  const sheet = xlsx.utils.aoa_to_sheet([
    HEADERS,
    ...transactions.map((tx) => [
      { t: 'n', v: toDayNumber(tx.date), z: 'yyyy-mm-dd' },
      tx.partner,
      tx.category,
      tx.bankCategory,
      { t: 'n', v: tx.direction === 'out' ? -tx.amount : tx.amount, z: '#,##0' },
      tx.excluded || tx.removed ? 'nem' : 'igen',
    ]),
  ]);
  sheet['!cols'] = [12, 32, 24, 24, 14, 11].map((wch) => ({ wch }));
  sheet['!autofilter'] = { ref: sheet['!ref'] };
  return sheet;
};

const today = () => {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
};

export const download = (name, ending, content, type) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}-${today()}.${ending}`;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers read the address only after the click has returned.
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

export const downloadSheet = async (transactions) => {
  const xlsx = await import('xlsx');
  const book = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(book, toSheet(xlsx, transactions), 'Tranzakciók');
  download(
    'budget-tranzakciok',
    'xlsx',
    xlsx.write(book, { type: 'array', bookType: 'xlsx' }),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
};
