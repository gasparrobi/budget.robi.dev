import { mergeImport, rowsToTransactions } from './importing.js';

const KEY = 'budget.v1';
const LEGACY_KEY = 'otp';
const LEGACY_NAME_KEY = 'otpFileName';

export const emptyState = () => ({
  imports: [],
  transactions: [],
  edits: {},
  limits: {},
  goals: [],
  rules: [],
  // Payments the user said are not recurring, by the key of src/lib/recurring.js.
  ignored: [],
  // Answers about own transfers, 'own' or 'not', by the key of src/lib/transfers.js.
  transfers: {},
  // New names for the bank's categories, and the icon and colour chosen for a category.
  names: {},
  styles: {},
});

// Reads saved data. Data from the previous version of the site is converted;
// its original keys stay in place until the user deletes their data.
export const load = (store = window.localStorage) => {
  try {
    const saved = store.getItem(KEY);
    if (saved) return { ...emptyState(), ...JSON.parse(saved) };
    const legacy = store.getItem(LEGACY_KEY);
    if (!legacy) return null;
    return mergeImport(emptyState(), {
      name: store.getItem(LEGACY_NAME_KEY) ?? 'Korábbi feltöltés',
      ...rowsToTransactions(JSON.parse(legacy)),
    }).state;
  } catch {
    return null;
  }
};

// Returns false when the browser refuses the write, for example when storage is full.
export const save = (state, store = window.localStorage) => {
  try {
    store.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
};

export const clear = (store = window.localStorage) =>
  [KEY, LEGACY_KEY, LEGACY_NAME_KEY].forEach((key) => store.removeItem(key));
