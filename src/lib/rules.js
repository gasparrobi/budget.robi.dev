// A rule: { text, direction, category }. It puts every transaction whose partner contains
// the text into the category. An empty direction means both income and expenses.

export const cleanText = (text) => text.trim().replace(/\s+/g, ' ');
export const plain = (text) => cleanText(text).toLocaleLowerCase('hu');

export const ruleKey = (rule) => `${rule.direction}|${plain(rule.text)}`;

// Returns a function that finds the rule for a transaction. The longest text wins, because
// it is the most specific; between equal ones, the rule that names a direction does.
export const ruleFinder = (rules) => {
  const ready = rules
    .map((rule) => ({ rule, text: plain(rule.text) }))
    .filter(({ text }) => text)
    .sort(
      (a, b) =>
        b.text.length - a.text.length ||
        Number(Boolean(b.rule.direction)) - Number(Boolean(a.rule.direction))
    );
  return (tx) => {
    if (!ready.length) return undefined;
    const partner = plain(tx.partner);
    return ready.find(
      ({ rule, text }) =>
        (!rule.direction || rule.direction === tx.direction) && partner.includes(text)
    )?.rule;
  };
};

// Adds a rule. One with the same text and direction is replaced in its place.
export const putRule = (rules, rule) => {
  const next = { ...rule, text: cleanText(rule.text) };
  return rules.some((item) => ruleKey(item) === ruleKey(next))
    ? rules.map((item) => (ruleKey(item) === ruleKey(next) ? next : item))
    : [...rules, next];
};
