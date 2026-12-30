const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const mapValues = (object, change) =>
  Object.fromEntries(Object.entries(object).map(([key, value]) => [key, change(value)]));

// The names of the icons in src/components/app/CategoryIcon.jsx.
export const ICON_NAMES = [
  'home',
  'food',
  'cart',
  'car',
  'bill',
  'phone',
  'bag',
  'ticket',
  'globe',
  'heart',
  'money',
  'bank',
  'gift',
  'school',
  'book',
  'music',
  'tools',
  'people',
  'sparkles',
  'other',
];

// The name the user gave to a category of the bank.
export const renamed = (names, category) =>
  has(names, category) ? names[category] : category;

// Gives a category a new name everywhere. When the new name is already in use, the two
// become one. The bank keeps sending the old name, so `names` also covers later imports.
// The user's own choices and rules are rewritten, which leaves the old name free for reuse.
export const renameCategory = (state, from, to) => {
  if (from === to) return state;
  const change = (category) => (category === from ? to : category);

  const names = mapValues(state.names, change);
  if (!has(names, from)) names[from] = to;
  Object.keys(names).forEach((key) => {
    if (names[key] === key) delete names[key];
  });

  const { [from]: limit, ...limits } = state.limits;
  if (limit !== undefined) limits[to] = (has(limits, to) ? limits[to] : 0) + limit;
  const { [from]: style, ...styles } = state.styles;
  if (style && !has(styles, to)) styles[to] = style;

  return {
    ...state,
    names,
    limits,
    styles,
    rules: state.rules.map((rule) => ({ ...rule, category: change(rule.category) })),
    edits: mapValues(state.edits, (edit) => ({
      ...edit,
      ...(edit.category && { category: change(edit.category) }),
      ...(edit.parts && { parts: joinParts(edit.parts, change) }),
    })),
  };
};

// Two parts of a split transaction can end up in the same category after a merge.
const joinParts = (parts, change) => {
  const amounts = new Map();
  parts.forEach((part) => {
    const category = change(part.category);
    amounts.set(category, (amounts.get(category) ?? 0) + part.amount);
  });
  return [...amounts].map(([category, amount]) => ({ category, amount }));
};
