import { ICON_NAMES } from './categories.js';
import { COLORS } from './colors.js';
import { ImportError } from './importing.js';
import { emptyState } from './storage.js';

const APP = 'budget.robi.dev';
const VERSION = 1;

const BROKEN = 'Ez a mentés hiányos vagy sérült, ezért nem töltöttük vissza.';

export const toBackup = (state, now = new Date()) =>
  JSON.stringify({ app: APP, version: VERSION, savedAt: now.toISOString(), state });

const isObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.length > 0;
const isAmount = (value) => Number.isFinite(value) && value >= 0;
const isDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const check = (valid) => {
  if (!valid) throw new ImportError(BROKEN);
};
const listOf = (list, valid) => {
  check(Array.isArray(list) && list.every(valid));
  return list;
};
const recordOf = (record, valid) => {
  check(isObject(record) && Object.values(record).every(valid));
  return record;
};
const maybe = (valid) => (value) => value === undefined || valid(value);
const isParts = (parts) =>
  Array.isArray(parts) &&
  parts.every((part) => isObject(part) && isText(part.category) && isAmount(part.amount));
const isStyle = (style) =>
  isObject(style) &&
  maybe((icon) => ICON_NAMES.includes(icon))(style.icon) &&
  maybe((color) => COLORS.includes(color))(style.color);
const isFlag = maybe((value) => typeof value === 'boolean');

// Reads a backup. Everything is checked before anything is replaced, because one bad value
// would be saved and break the app at every later visit.
export const parseBackup = (text) => {
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    file = null;
  }
  if (!isObject(file) || file.app !== APP) {
    throw new ImportError(
      'Ez nem a Budget biztonsági mentése. A „budget-mentes” kezdetű json fájlt válaszd.'
    );
  }
  if (file.version !== VERSION) {
    throw new ImportError(
      'Ez a mentés az oldal egy másik változatával készült. Frissítsd az oldalt, és próbáld újra.'
    );
  }
  check(isObject(file.state) && !Number.isNaN(Date.parse(file.savedAt)));
  const saved = { ...emptyState(), ...file.state };

  const imports = listOf(
    saved.imports,
    (item) =>
      isObject(item) &&
      isText(item.id) &&
      isText(item.name) &&
      isDate(item.from) &&
      isDate(item.to) &&
      isAmount(item.count)
  );
  const known = new Set(imports.map((item) => item.id));
  const transactions = listOf(
    saved.transactions,
    (tx) =>
      isObject(tx) &&
      isText(tx.id) &&
      isDate(tx.date) &&
      ['in', 'out'].includes(tx.direction) &&
      isAmount(tx.amount) &&
      isText(tx.partner) &&
      isText(tx.category) &&
      Array.isArray(tx.importIds) &&
      tx.importIds.length > 0 &&
      tx.importIds.every((id) => known.has(id))
  );
  check(new Set(transactions.map((tx) => tx.id)).size === transactions.length);

  return {
    savedAt: file.savedAt,
    state: {
      imports,
      transactions,
      edits: recordOf(
        saved.edits,
        (edit) =>
          isObject(edit) &&
          maybe(isText)(edit.category) &&
          maybe(isParts)(edit.parts) &&
          isFlag(edit.excluded) &&
          isFlag(edit.removed)
      ),
      limits: recordOf(saved.limits, isAmount),
      goals: listOf(
        saved.goals,
        (goal) =>
          isObject(goal) &&
          isText(goal.id) &&
          isText(goal.name) &&
          isAmount(goal.target) &&
          goal.target > 0 &&
          isAmount(goal.saved) &&
          (!goal.deadline || isDate(`${goal.deadline}-01`))
      ),
      rules: listOf(
        saved.rules,
        (rule) =>
          isObject(rule) &&
          isText(rule.text) &&
          isText(rule.category) &&
          ['', 'in', 'out'].includes(rule.direction)
      ),
      ignored: listOf(saved.ignored, isText),
      transfers: recordOf(saved.transfers, (answer) => ['own', 'not'].includes(answer)),
      names: recordOf(saved.names, isText),
      styles: recordOf(saved.styles, isStyle),
    },
  };
};
