import { detectBank } from './banks/index.js';

export class ImportError extends Error {}

const fingerprint = (tx) => [tx.date, tx.direction, tx.amount, tx.partner].join('|');

// Identical rows in one file are separate purchases, so each gets its own number.
// The ids are stable, which lets overlapping exports merge without double counting
// and keeps the user's own corrections attached.
export const withIds = (transactions) => {
  const seen = new Map();
  return transactions.map((tx) => {
    const key = fingerprint(tx);
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    return { ...tx, id: `${key}|${n}` };
  });
};

export const rowsToTransactions = (rows) => {
  const bank = detectBank(rows);
  if (!bank) {
    throw new ImportError(
      'Ezt a fájlt nem ismertük fel. Az OTP InternetBankból letöltött, xlsx formátumú tranzakciólistát töltsd fel.'
    );
  }
  const transactions = withIds(bank.parse(rows));
  if (!transactions.length) {
    throw new ImportError(
      'A fájlban nem találtunk tranzakciót. Tölts le egy új kivonatot másik időszakra.'
    );
  }
  return { bank: bank.id, transactions };
};

// Adds an import to the state. A transaction already known is not added again,
// but remembers every import it came from, so removing one import is safe.
export const mergeImport = (state, { name, bank, transactions }, now = new Date()) => {
  const id = `${now.getTime()}-${state.imports.length}`;
  const incoming = new Map(transactions.map((tx) => [tx.id, tx]));
  const merged = state.transactions.map((tx) =>
    incoming.has(tx.id) ? { ...tx, importIds: [...tx.importIds, id] } : tx
  );
  state.transactions.forEach((tx) => incoming.delete(tx.id));
  const added = [...incoming.values()].map((tx) => ({ ...tx, importIds: [id] }));
  const dates = transactions.map((tx) => tx.date).sort();
  return {
    added: added.length,
    skipped: transactions.length - added.length,
    state: {
      ...state,
      transactions: [...merged, ...added],
      imports: [
        ...state.imports,
        {
          id,
          name,
          bank,
          addedAt: now.toISOString(),
          count: transactions.length,
          from: dates[0],
          to: dates[dates.length - 1],
        },
      ],
    },
  };
};

export const removeImport = (state, id) => ({
  ...state,
  imports: state.imports.filter((item) => item.id !== id),
  transactions: state.transactions.flatMap((tx) => {
    const importIds = tx.importIds.filter((importId) => importId !== id);
    return importIds.length ? [{ ...tx, importIds }] : [];
  }),
});

export const readFile = async (file) => {
  if (/\.json$/i.test(file.name)) {
    throw new ImportError(
      'Ez biztonsági mentésnek tűnik. Az Adatok oldalon, a „Mentés visszatöltése” gombbal töltheted vissza.'
    );
  }
  const xlsx = await import('xlsx');
  let rows;
  try {
    const workbook = xlsx.read(await file.arrayBuffer(), { type: 'array' });
    rows = xlsx.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
  } catch {
    throw new ImportError(
      'A fájlt nem sikerült megnyitni. Ellenőrizd, hogy xlsx formátumú-e.'
    );
  }
  return { name: file.name, ...rowsToTransactions(rows) };
};
