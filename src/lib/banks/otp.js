// OTP Bank xlsx export. Column names are the bank's own and must match exactly.
const COLUMNS = {
  date: 'Tranzakció dátuma',
  direction: 'Bejövő/Kimenő',
  amount: 'Összeg',
  category: 'Költési kategória',
  partner: 'Partner neve',
};
const REQUIRED = [COLUMNS.date, COLUMNS.direction, COLUMNS.amount];

export const NO_CATEGORY = 'Nincs kategória';
export const NO_PARTNER = 'Ismeretlen partner';

const toAmount = (value) => {
  if (typeof value === 'number') return value;
  return Number(
    String(value ?? '')
      .replace(/[^\d,.-]/g, '')
      .replace(',', '.')
  );
};

// Excel stores real dates as a day count from 1899-12-30.
const toDate = (value) => {
  if (typeof value === 'number') {
    return new Date(Math.round((value - 25569) * 86400000)).toISOString().slice(0, 10);
  }
  const match = String(value ?? '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  return match
    ? `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`
    : null;
};

const toText = (value, fallback) => String(value ?? '').trim() || fallback;

const otp = {
  id: 'otp',
  name: 'OTP Bank',

  matches: (rows) =>
    rows.length > 0 && REQUIRED.every((column) => rows.some((row) => column in row)),

  // Returns normalised transactions; `amount` is always positive.
  parse: (rows) =>
    rows.flatMap((row) => {
      const date = toDate(row[COLUMNS.date]);
      const amount = Math.abs(toAmount(row[COLUMNS.amount]));
      const direction = { Bejövő: 'in', Kimenő: 'out' }[toText(row[COLUMNS.direction])];
      if (!date || !direction || !Number.isFinite(amount) || amount === 0) return [];
      return [
        {
          date,
          direction,
          amount,
          category: toText(row[COLUMNS.category], NO_CATEGORY),
          partner: toText(row[COLUMNS.partner], NO_PARTNER),
        },
      ];
    }),
};

export default otp;
